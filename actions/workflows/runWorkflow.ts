"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { flowToExecutionPlan } from "@/lib/workflow/executionPlan";
import { executeWorkflow } from "@/lib/workflow/executeWorkflow";
import { TaskRegistry } from "@/lib/workflow/task/registry";
import type { AppNode } from "@/types/appNode";
import type { Edge } from "@xyflow/react";
import {
  WorkflowExecutionStatus,
  WorkflowExecutionTrigger,
} from "@/types/workflow";

// runWorkflow — creates the execution + phases, then fires
// executeWorkflow fire-and-forget before redirecting to the viewer.
// Published workflows run their saved executionPlan; draft/manual runs
// validate the live flow definition. An optional flowDefinition lets
// the editor pass the current (possibly unsaved) canvas.
export async function runWorkflow(form: {
  workflowId: string;
  flowDefinition?: string;
}) {
  const userId = await requireAuth();
  const { workflowId, flowDefinition } = form;
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId, userId },
  });
  if (!workflow) throw new Error("Workflow not found");

  let plan: { phase: number; nodes: string[] }[];
  let nodes: AppNode[] = [];
  let definition = flowDefinition ?? workflow.definition;

  if (workflow.status === "PUBLISHED" && workflow.executionPlan) {
    plan = JSON.parse(workflow.executionPlan);
    const flow = JSON.parse(definition || "{}");
    nodes = flow.nodes ?? [];
  } else {
    const flow = JSON.parse(definition || "{}");
    nodes = flow.nodes ?? [];
    const edges: Edge[] = flow.edges ?? [];
    const result = flowToExecutionPlan(nodes, edges);
    if (result.error || !result.executionPlan) {
      throw new Error("Workflow is not valid");
    }
    plan = result.executionPlan;
  }

  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const execution = await prisma.workflowExecution.create({
    data: {
      workflowId,
      userId,
      trigger: WorkflowExecutionTrigger.MANUAL,
      status: WorkflowExecutionStatus.RUNNING,
      definition,
      phases: {
        create: plan.flatMap((phase) =>
          phase.nodes.map((nodeId, index) => {
            const node = nodeById.get(nodeId);
            return {
              userId,
              status: "PENDING",
              number: phase.phase,
              node: JSON.stringify(node ?? { id: nodeId }),
              name: node ? TaskRegistry[node.data.type].label : nodeId,
            };
          })
        ),
      },
    },
  });

  // Fire-and-forget: the viewer polls the execution status.
  executeWorkflow(execution.id).catch((error) => {
    console.error("executeWorkflow failed", error);
  });

  redirect(`/workflow/runs/${workflowId}/${execution.id}`);
}
