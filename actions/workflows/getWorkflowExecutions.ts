"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function getWorkflowExecutions(workflowId: string) {
  const userId = await requireAuth();
  return prisma.workflowExecution.findMany({
    where: { workflowId, userId },
    orderBy: { createdAt: "desc" },
  });
}
