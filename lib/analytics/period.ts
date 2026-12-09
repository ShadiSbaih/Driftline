import type { Period } from "@/types/analytics";

// periodToDateRange (notes-15): a Period {year, month} (month 0-based)
// maps to the full calendar month in local time.
export function periodToDateRange(period: Period): {
  startDate: Date;
  endDate: Date;
} {
  const startDate = new Date(period.year, period.month, 1);
  const endDate = new Date(period.year, period.month + 1, 0, 23, 59, 59, 999);
  return { startDate, endDate };
}
