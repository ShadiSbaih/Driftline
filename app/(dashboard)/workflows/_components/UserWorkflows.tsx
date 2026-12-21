import { getWorkflowsForUser } from "@/actions/workflows/getWorkflowsForUser";
import { EmptyStateArt } from "@/components/StorybookAccents";
import type { Workflow } from "@/types/workflow";
import CreateWorkflowDialog from "./CreateWorkflowDialog";
import WorkflowCard from "./WorkflowCard";

export default async function UserWorkflows() {
  const workflows = await getWorkflowsForUser();

  if (workflows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-card bg-card px-8 py-14 text-center surface-inset">
        <EmptyStateArt variant="workflows" />
        <div className="flex flex-col gap-1">
          <p className="text-[19px] font-medium tracking-[-0.016em] text-heading-charcoal dark:text-foreground">
            No workflow created yet
          </p>
          <p className="text-[15px] text-body-brown dark:text-muted-foreground">
            Click the button below to create your first workflow
          </p>
        </div>
        <CreateWorkflowDialog triggerText="Create your first workflow" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      {workflows.map((workflow: Workflow) => (
        <WorkflowCard key={workflow.id} workflow={workflow} />
      ))}
    </div>
  );
}
