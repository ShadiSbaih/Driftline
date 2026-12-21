import { Skeleton } from "@/components/ui/skeleton";
import UserWorkflowsSkeleton from "./_components/UserWorkflowsSkeleton";

export default function WorkflowsLoading() {
  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="h-full py-6">
        <UserWorkflowsSkeleton />
      </div>
    </div>
  );
}
