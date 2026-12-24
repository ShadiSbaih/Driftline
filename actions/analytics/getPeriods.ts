"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import type { Period } from "@/types/analytics";

// getPeriods — earliest year from the user's first execution via a
// Prisma aggregate (notes-15). The returned list runs from that year
// to the current year, latest month first within the current year.
export async function getPeriods(): Promise<Period[]> {
  const userId = await requireAuth();
  const firstExecution = await prisma.workflowExecution.aggregate({
    where: { userId },
    _min: { createdAt: true },
  });
  const startYear = firstExecution._min.createdAt?.getUTCFullYear();
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();
  if (!startYear) return [{ year: currentYear, month: currentMonth }];
  const periods: Period[] = [];
  for (let year = currentYear; year >= startYear; year--) {
    const maxMonth = year === currentYear ? currentMonth : 11;
    for (let month = maxMonth; month >= 0; month--) {
      periods.push({ year, month });
    }
  }
  return periods;
}
