"use server";

import { eachDayOfInterval } from "date-fns";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import type { ExecutionStats, Period } from "@/types/analytics";
import { periodToDateRange } from "@/lib/analytics/period";

// Per-day {success, failed} accumulator via eachDayOfInterval.
// Computed in JS (not SQL) on purpose — database independence,
// as the narrator states on camera.
export async function getWorkflowExecutionStats(
  period: Period
): Promise<ExecutionStats[]> {
  const userId = await requireAuth();
  const { startDate, endDate } = periodToDateRange(period);
  const executions = await prisma.workflowExecution.findMany({
    where: {
      userId,
      createdAt: { gte: startDate, lte: endDate },
    },
    select: { status: true, createdAt: true },
  });
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const stats = new Map<string, ExecutionStats>();
  for (const day of days) {
    const key = day.toISOString().split("T")[0];
    stats.set(key, { date: key, success: 0, failed: 0 });
  }
  for (const execution of executions) {
    const key = execution.createdAt.toISOString().split("T")[0];
    const entry = stats.get(key);
    if (!entry) continue;
    if (execution.status === "COMPLETED") entry.success += 1;
    else if (execution.status === "FAILED") entry.failed += 1;
  }
  return [...stats.values()];
}
