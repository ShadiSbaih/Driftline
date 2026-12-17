"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

// Phase details, user-scoped via a join on the parent execution —
// there is no userId-based authz on ExecutionPhase itself (verified
// on camera by hard-coding a bogus user id).
export async function getWorkflowPhaseDetails(phaseId: string) {
  const userId = await requireAuth();
  return prisma.executionPhase.findUnique({
    where: { id: phaseId, execution: { userId } },
    include: { logs: { orderBy: { timestamp: "asc" } } },
  });
}
