import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { getWorkflowsForUser } from "@/actions/workflows/getWorkflowsForUser";
import TopBar from "@/app/workflow/_components/topbar/TopBar";
import ExecutionViewerWrapper from "./_components/ExecutionViewerWrapper";

export default async function ExecutionViewerPage({
  params,
}: {
  params: { workflowId: string; executionId: string };
}) {
  const workflows = await getWorkflowsForUser();
  const workflow = workflows.find((w: (typeof workflows)[number]) => w.id === params.workflowId);
  if (!workflow) {
    return <div className="flex items-center justify-center h-full">Workflow not found</div>;
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
      <TopBar
        workflow={workflow}
        title="Execution details"
        subtitle={`Run ${params.executionId.slice(-8)} · ${workflow.name}`}
        hideButtons
      />
      <section className="flex min-h-0 flex-1 overflow-hidden">
        <Suspense
          fallback={
            <div className="flex items-center justify-center w-full h-full">
              <Loader2 size={30} className="animate-spin" />
            </div>
          }
        >
          <ExecutionViewerWrapper executionId={params.executionId} />
        </Suspense>
      </section>
    </div>
  );
}
