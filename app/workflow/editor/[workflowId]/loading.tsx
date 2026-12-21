import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background">
      {/* Topbar skeleton */}
      <div className="flex h-[60px] items-center justify-between border-b border-separate px-4">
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
      <div className="flex flex-1 overflow-hidden">
        <div className="hidden w-[300px] flex-col gap-3 border-r border-separate p-4 md:flex">
          <Skeleton className="h-5 w-28" />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
        <div className="relative flex flex-1 items-center justify-center bg-muted/20">
          <div className="flex items-center gap-10">
            <Skeleton className="h-36 w-56 rounded-xl" />
            <Skeleton className="hidden h-40 w-56 rounded-xl sm:block" />
          </div>
        </div>
      </div>
    </div>
  );
}
