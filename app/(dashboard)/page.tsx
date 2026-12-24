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

function StatsCardsSkeleton() {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-card bg-card p-8 surface-inset">
          <div className="flex items-center justify-between pb-3">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="size-8 rounded-full" />
          </div>
          <Skeleton className="h-9 w-20" />
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  const barHeights = [30, 55, 40, 70, 50, 85, 60, 45, 75, 65, 90, 50];
  return (
    <div className="rounded-card bg-card p-8 surface-inset">
      <div className="flex flex-col gap-2 pb-6">
        <div className="flex items-center gap-2">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-7 w-64" />
        </div>
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex h-[200px] items-end justify-between gap-2 border-b border-border px-2 pb-2">
        {barHeights.map((h, i) => (
          <Skeleton key={i} className="w-full rounded-t-sm" style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-6">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: { month?: string; year?: string };
}) {
  const currentDate = new Date();
  const parsedMonth = searchParams.month ? Number(searchParams.month) : NaN;
  const parsedYear = searchParams.year ? Number(searchParams.year) : NaN;
  const period: Period = {
    month:
      Number.isInteger(parsedMonth) && parsedMonth >= 0 && parsedMonth <= 11
        ? parsedMonth
        : currentDate.getUTCMonth(),
    year:
      Number.isInteger(parsedYear) &&
      parsedYear >= 2000 &&
      parsedYear <= currentDate.getUTCFullYear() + 1
        ? parsedYear
        : currentDate.getUTCFullYear(),
  };

  return (
    <div className="flex h-full flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[44px]">
            Home
          </h1>
          <p className="mt-1 text-[16px] text-body-brown dark:text-muted-foreground">
            Overview of your scraping workflow executions
          </p>
        </div>
        <Suspense fallback={<Skeleton className="h-9 w-[180px] rounded-card" />}>
          <PeriodSelectorWrapper selectedPeriod={period} />
        </Suspense>
      </div>
      <Suspense fallback={<StatsCardsSkeleton />}>
        <StatsCards selectedPeriod={period} />
      </Suspense>
      <Suspense fallback={<ChartSkeleton />}>
        <ExecutionStatusChartWrapper selectedPeriod={period} />
      </Suspense>
    </div>
  );
}
