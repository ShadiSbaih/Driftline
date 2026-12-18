import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getWorkflowExecutionStats } from "@/actions/analytics/getWorkflowExecutionStats";
import { ExecutionStatusChart } from "@/app/(dashboard)/home/_components/ExecutionStatusChart";
import { PeriodSelectorWrapper } from "@/app/(dashboard)/home/_components/PeriodSelectorWrapper";
import { StatsCards } from "@/app/(dashboard)/home/_components/StatsCards";
import type { Period } from "@/types/analytics";

async function ExecutionStatusChartWrapper({ selectedPeriod }: { selectedPeriod: Period }) {
  const data = await getWorkflowExecutionStats(selectedPeriod);
  return <ExecutionStatusChart data={data} />;
}

export default function HomePage({
  searchParams,
}: {
  searchParams: { month?: string; year?: string };
}) {
  const currentDate = new Date();
  const period: Period = {
    month: searchParams.month ? parseInt(searchParams.month) : currentDate.getMonth(),
    year: searchParams.year ? parseInt(searchParams.year) : currentDate.getFullYear(),
  };

  return (
    <div className="flex h-full flex-1 flex-col gap-4">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold">Home</h1>
        <Suspense fallback={<Skeleton className="h-[40px] w-[180px]" />}>
          <PeriodSelectorWrapper selectedPeriod={period} />
        </Suspense>
      </div>
      <Suspense
        fallback={
          <div className="grid gap-3 lg:grid-cols-2">
            <Skeleton className="h-[104px]" />
            <Skeleton className="h-[104px]" />
          </div>
        }
      >
        <StatsCards selectedPeriod={period} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-[280px]" />}>
        <ExecutionStatusChartWrapper selectedPeriod={period} />
      </Suspense>
    </div>
  );
}
