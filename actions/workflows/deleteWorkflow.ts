"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function deleteWorkflow(id: string) {
  const userId = await requireAuth();
  await prisma.workflow.delete({ where: { id, userId } });
  revalidatePath("/workflows");
}
