import type { Period } from "@/types/analytics";

// periodToDateRange (notes-15): a Period {year, month} (month 0-based)
// maps to the full calendar month in UTC, so the dashboard shows the same
// numbers on every server (specs/006, R5).
export function periodToDateRange(period: Period): {
  startDate: Date;
  endDate: Date;
} {
  const startDate = new Date(Date.UTC(period.year, period.month, 1));
  const endDate = new Date(Date.UTC(period.year, period.month + 1, 1) - 1);
  return { startDate, endDate };
}
