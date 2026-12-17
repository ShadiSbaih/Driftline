"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function getWorkflowExecutionWithPhases(executionId: string) {
  const userId = await requireAuth();
  return prisma.workflowExecution.findUnique({
    where: { id: executionId, userId },
    include: {
      phases: { orderBy: { number: "asc" } },
      workflow: true,
    },
  });
}
