"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function removeWorkflowSchedule(id: string) {
  const userId = await requireAuth();
  await prisma.workflow.update({
    where: { id, userId },
    data: { cron: null, nextRunAt: null },
  });
  revalidatePath("/workflows");
}
