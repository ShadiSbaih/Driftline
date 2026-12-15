import { requireAuth } from "@/lib/auth";
import { getWorkflowsForUser } from "@/actions/workflows/getWorkflowsForUser";
import Editor from "@/app/workflow/_components/Editor";

export default async function EditorPage({
  params,
}: {
  params: { workflowId: string };
}) {
  const userId = await requireAuth();
  if (!userId) {
    return <div className="flex items-center justify-center h-full">Unauthenticated</div>;
  }

  const workflows = await getWorkflowsForUser();
  const workflow = workflows.find((w: (typeof workflows)[number]) => w.id === params.workflowId);
  if (!workflow) {
    return <div className="flex items-center justify-center h-full">Workflow not found</div>;
  }

  return <Editor workflow={workflow} />;
}
