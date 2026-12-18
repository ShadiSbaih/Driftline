import { getPeriods } from "@/actions/analytics/getPeriods";
import { PeriodSelector } from "@/app/(dashboard)/home/_components/PeriodSelector";
import type { Period } from "@/types/analytics";

export async function PeriodSelectorWrapper({ selectedPeriod }: { selectedPeriod: Period }) {
  const periods = await getPeriods();
  return <PeriodSelector periods={periods} selectedPeriod={selectedPeriod} />;
}
