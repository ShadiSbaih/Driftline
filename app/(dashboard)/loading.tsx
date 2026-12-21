import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  const barHeights = [30, 55, 40, 70, 50, 85, 60, 45, 75, 65, 90, 50];

  return (
    <div className="flex h-full flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-10 w-[180px]" />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl border border-separate bg-card p-6">
            <div className="flex items-center justify-between pb-3">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-separate bg-card p-6">
        <div className="flex flex-col gap-2 pb-6">
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded" />
            <Skeleton className="h-7 w-64" />
          </div>
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex h-[200px] items-end justify-between gap-2 border-b border-border/60 px-2 pb-2">
          {barHeights.map((h, i) => (
            <Skeleton key={i} className="w-full rounded-t-sm" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-6">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}
