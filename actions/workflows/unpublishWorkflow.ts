"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function unpublishWorkflow(id: string) {
  const userId = await requireAuth();
  await prisma.workflow.update({
    where: { id, userId },
    data: { status: "DRAFT", executionPlan: null },
  });
  revalidatePath(`/workflow/editor/${id}`);
}
