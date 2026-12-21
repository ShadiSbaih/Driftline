"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { createWorkflowSchema, type createWorkflowSchemaType } from "@/schema/workflows";
import { createFlowNode } from "@/lib/workflow/createFlowNode";
import { TaskType } from "@/types/task";

export async function createWorkflow(form: createWorkflowSchemaType) {
  const { success, data } = createWorkflowSchema.safeParse(form);
  if (!success) throw new Error("Invalid form data");
  const userId = await requireAuth();

  // The initial definition is a single Launch-Browser entry-point node
  // (the "TODO" placeholder from the early chunks was replaced on
  // camera with `{}` and then with this entry-point node).
  const entryNode = createFlowNode(TaskType.LAUNCH_BROWSER);
  const definition = JSON.stringify({ nodes: [entryNode], edges: [] });

  const result = await prisma.workflow.create({
    data: {
      name: data.name,
      description: data.description,
      status: "DRAFT",
      definition,
      userId,
    },
  });

  redirect(`/workflow/editor/${result.id}`);
}
