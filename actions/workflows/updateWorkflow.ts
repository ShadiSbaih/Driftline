"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function updateWorkflow({
  id,
  definition,
}: {
  id: string;
  definition: string;
}) {
  const userId = await requireAuth();
  const workflow = await prisma.workflow.findUnique({
    where: { id, userId },
  });
  if (!workflow) throw new Error("Workflow not found");
  if (workflow.status !== "DRAFT") {
    throw new Error("Workflow is not a draft");
  }
  await prisma.workflow.update({
    data: { definition },
    where: { id, userId },
  });
  revalidatePath("/workflows");
}
