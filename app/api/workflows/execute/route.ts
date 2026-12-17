import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { parseExpression } from "cron-parser";
import { prisma } from "@/lib/prisma";
import { executeWorkflow } from "@/lib/workflow/executeWorkflow";
import {
  WorkflowExecutionStatus,
  WorkflowExecutionTrigger,
} from "@/types/workflow";

// GET /api/workflows/execute (notes-12 §1.17-1.19).
// Bearer API_SECRET checked with timingSafeEqual (which throws when
// the buffers differ in length — noted in notes-12 §9). Reads
// workflowId, creates an execution with trigger CRON, advances
// nextRunAt (the duplicate-run bug fix threads nextRunAt through
// executeWorkflow / initializeWorkflowExecution), and runs it.
// Made public in middleware.ts (the initial 404 fix).
export async function GET(request: Request) {
  const authHeader = request.headers.get("Authorization");
  if (!isValidSecret(authHeader)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const workflowId = searchParams.get("workflowId");
  if (!workflowId) {
    return new NextResponse("workflowId is required", { status: 400 });
  }

  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId },
  });
  if (!workflow) {
    return new NextResponse("Workflow not found", { status: 404 });
  }
  if (workflow.status !== "PUBLISHED" || !workflow.executionPlan) {
    return new NextResponse("Workflow is not published", { status: 400 });
  }

  const plan: { phase: number; nodes: string[] }[] = JSON.parse(
    workflow.executionPlan
  );
  const flow = JSON.parse(workflow.definition || "{}");
  const nodes: { id: string; data: { type: string; label?: string } }[] =
    flow.nodes ?? [];
  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  // Advance nextRunAt now, so a second cron hit cannot re-run the
  // same slot (duplicate-run bug fix, notes-12).
  let nextRunAt: Date | undefined;
  if (workflow.cron) {
    try {
      nextRunAt = parseExpression(workflow.cron, { tz: "UTC" })
        .next()
        .toDate();
    } catch {
      nextRunAt = undefined;
    }
  }

  const execution = await prisma.workflowExecution.create({
    data: {
      workflowId,
      userId: workflow.userId,
      trigger: WorkflowExecutionTrigger.CRON,
      status: WorkflowExecutionStatus.RUNNING,
      definition: workflow.definition,
      phases: {
        create: plan.flatMap((phase) =>
          phase.nodes.map((nodeId) => {
            const node = nodeById.get(nodeId);
            return {
              userId: workflow.userId,
              status: "PENDING",
              number: phase.phase,
              node: JSON.stringify(node ?? { id: nodeId }),
              name: node?.data?.label ?? node?.data?.type ?? nodeId,
            };
          })
        ),
      },
    },
  });

  executeWorkflow(execution.id, nextRunAt).catch((error) => {
    console.error("executeWorkflow failed", error);
  });

  return NextResponse.json({ executionId: execution.id });
}

function isValidSecret(authHeader: string | null): boolean {
  const apiSecret = process.env.API_SECRET;
  if (!apiSecret) return false;
  if (!authHeader?.startsWith("Bearer ")) return false;
  const secret = authHeader.slice("Bearer ".length);
  try {
    return timingSafeEqual(Buffer.from(secret), Buffer.from(apiSecret));
  } catch {
    return false;
  }
}
