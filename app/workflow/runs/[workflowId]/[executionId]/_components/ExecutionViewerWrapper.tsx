import { getWorkflowExecutionWithPhases } from "@/actions/workflows/getWorkflowExecutionWithPhases";
import ExecutionViewer from "./ExecutionViewer";

export default async function ExecutionViewerWrapper({
  executionId,
}: {
  executionId: string;
}) {
  const execution = await getWorkflowExecutionWithPhases(executionId);
  if (!execution) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        Execution not found
      </div>
    );
  }

  return <ExecutionViewer initialData={execution} />;
}
