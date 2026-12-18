"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import type { Period, StatsCardValues } from "@/types/analytics";
import { periodToDateRange } from "@/lib/analytics/period";

export async function getStatsCardValues(
  period: Period
): Promise<StatsCardValues> {
  const userId = await requireAuth();
  const { startDate, endDate } = periodToDateRange(period);
  const [workflowExecutions, phaseExecutions] = await Promise.all([
    prisma.workflowExecution.count({
      where: {
        userId,
        createdAt: { gte: startDate, lte: endDate },
      },
    }),
    prisma.executionPhase.count({
      where: {
        userId,
        execution: {
          userId,
          createdAt: { gte: startDate, lte: endDate },
        },
      },
    }),
  ]);
  return {
    workflowExecutions,
    phaseExecutions,
  };
}
