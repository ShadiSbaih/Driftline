import { Suspense } from "react";
import CreateWorkflowDialog from "./_components/CreateWorkflowDialog";
import UserWorkflows from "./_components/UserWorkflows";
import UserWorkflowsSkeleton from "./_components/UserWorkflowsSkeleton";

export default function WorkflowsPage() {
  return (
    <div className="flex h-full flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-[44px] font-medium leading-[1.1] tracking-[-0.02em]">
            Workflows
          </h1>
          <p className="mt-1 text-[16px] text-body-brown dark:text-muted-foreground">
            Manage your workflows
          </p>
        </div>
        <CreateWorkflowDialog />
      </div>
      <div className="h-full">
        <Suspense fallback={<UserWorkflowsSkeleton />}>
          <UserWorkflows />
        </Suspense>
      </div>
    </div>
  );
}
