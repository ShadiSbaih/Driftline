"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import {
  duplicateWorkflowSchema,
  type duplicateWorkflowSchemaType,
} from "@/schema/workflows";

export async function duplicateWorkflow(form: duplicateWorkflowSchemaType) {
  const { success, data } = duplicateWorkflowSchema.safeParse(form);
  if (!success) throw new Error("Invalid form data");
  const userId = await requireAuth();
  const source = await prisma.workflow.findUnique({
    where: { id: data.workflowId, userId },
  });
  if (!source) throw new Error("Workflow not found");
  // Only the definition is copied, into a new DRAFT workflow.
  const result = await prisma.workflow.create({
    data: {
      name: data.name,
      description: data.description,
      status: "DRAFT",
      definition: source.definition,
      userId,
    },
  });
  revalidatePath("/workflows");
  return result;
}
