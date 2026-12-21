import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-background">
      {/* Topbar skeleton */}
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-md" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
      {/* Task menu + canvas skeleton */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="hidden w-[260px] shrink-0 flex-col gap-3 border-r border-border p-4 md:flex">
          <Skeleton className="h-8 w-full" />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-9 w-full rounded-card" />
          ))}
        </div>
        <div className="relative flex flex-1 items-center justify-center bg-muted/20">
          <div className="flex items-center gap-10">
            <Skeleton className="h-36 w-[300px] rounded-card" />
            <Skeleton className="hidden h-40 w-[300px] rounded-card lg:block" />
          </div>
        </div>
      </div>
    </div>
  );
}
