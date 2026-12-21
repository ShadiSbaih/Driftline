"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { flowToExecutionPlan } from "@/lib/workflow/executionPlan";
import type { AppNode } from "@/types/appNode";
import type { Edge } from "@xyflow/react";

export async function publishWorkflow(id: string) {
  const userId = await requireAuth();
  const workflow = await prisma.workflow.findUnique({
    where: { id, userId },
  });
  if (!workflow) throw new Error("Workflow not found");
  if (workflow.status !== "DRAFT") {
    throw new Error("Workflow is not a draft");
  }
  const flow = JSON.parse(workflow.definition || "{}");
  const nodes: AppNode[] = flow.nodes ?? [];
  const edges: Edge[] = flow.edges ?? [];
  const { executionPlan, error } = flowToExecutionPlan(nodes, edges);
  if (error || !executionPlan) {
    throw new Error("Workflow is not valid");
  }
  await prisma.workflow.update({
    where: { id, userId },
    data: {
      status: "PUBLISHED",
      executionPlan: JSON.stringify(executionPlan),
    },
  });
  revalidatePath(`/workflow/editor/${id}`);
}
