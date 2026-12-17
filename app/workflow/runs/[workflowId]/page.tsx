import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { getWorkflowsForUser } from "@/actions/workflows/getWorkflowsForUser";
import { getWorkflowExecutions } from "@/actions/workflows/getWorkflowExecutions";
import TopBar from "@/app/workflow/_components/topbar/TopBar";
import ExecutionsTable from "./_components/ExecutionsTable";

async function ExecutionsTableWrapper({ workflowId }: { workflowId: string }) {
  const executions = await getWorkflowExecutions(workflowId);
  if (!executions || executions.length === 0) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <p className="text-muted-foreground">
          No runs have been triggered yet for this workflow.
        </p>
      </div>
    );
  }
  return <ExecutionsTable workflowId={workflowId} initialData={executions} />;
}

export default async function RunsPage({
  params,
}: {
  params: { workflowId: string };
}) {
  const workflows = await getWorkflowsForUser();
  const workflow = workflows.find((w: (typeof workflows)[number]) => w.id === params.workflowId);
  if (!workflow) {
    return <div className="flex items-center justify-center h-full">Workflow not found</div>;
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <TopBar
        workflow={workflow}
        title="All runs"
        subtitle="List of all your workflow runs"
        hideButtons
      />
      <section className="flex h-full overflow-hidden">
        <Suspense
          fallback={
            <div className="flex items-center justify-center w-full h-full">
              <Loader2 size={30} className="animate-spin" />
            </div>
          }
        >
          <ExecutionsTableWrapper workflowId={params.workflowId} />
        </Suspense>
      </section>
    </div>
  );
}
