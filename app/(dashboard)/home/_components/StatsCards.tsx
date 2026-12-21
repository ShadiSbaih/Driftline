import { Layers, Shuffle } from "lucide-react";
import { getStatsCardValues } from "@/actions/analytics/getStatsCardValues";
import { StatsCard } from "@/app/(dashboard)/home/_components/StatsCard";
import type { Period } from "@/types/analytics";

export async function StatsCards({ selectedPeriod }: { selectedPeriod: Period }) {
  const data = await getStatsCardValues(selectedPeriod);

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <StatsCard title="Workflow executions" value={data.workflowExecutions} icon={Layers} />
      <StatsCard title="Phase executions" value={data.phaseExecutions} icon={Shuffle} />
    </div>
  );
}
