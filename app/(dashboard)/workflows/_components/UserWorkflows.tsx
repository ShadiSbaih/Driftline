import { Layers } from "lucide-react";
import { getWorkflowsForUser } from "@/actions/workflows/getWorkflowsForUser";
import type { Workflow } from "@/types/workflow";
import CreateWorkflowDialog from "./CreateWorkflowDialog";
import WorkflowCard from "./WorkflowCard";

export default async function UserWorkflows() {
  const workflows = await getWorkflowsForUser();

  if (workflows.length === 0) {
    return (
      <div className="flex flex-col gap-4 items-center justify-center">
        <div className="rounded-full bg-accent w-20 h-20 flex items-center justify-center">
          {/* The exact empty-state icon is not narrated in the notes;
              Layers matches the create-workflow dialog icon. */}
          <Layers className="h-10 w-10 text-muted-foreground" />
        </div>
        <div className="flex flex-col gap-1 text-center">
          <p className="font-bold">No workflow created yet</p>
          <p className="text-sm text-muted-foreground">
            Click the button below to create your first workflow
          </p>
        </div>
        <CreateWorkflowDialog triggerText="Create your first workflow" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {workflows.map((workflow: Workflow) => (
        <WorkflowCard key={workflow.id} workflow={workflow} />
      ))}
    </div>
  );
}
