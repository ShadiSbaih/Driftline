"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runWorkflow } from "@/actions/workflows/runWorkflow";

export default function RunButton({
  workflowId,
  flowDefinition,
}: {
  workflowId: string;
  flowDefinition?: string;
}) {
  const router = useRouter();

  const mutation = useMutation({
    // runWorkflow takes a single object argument
    // { workflowId, flowDefinition? }.
    mutationFn: ({
      workflowId,
      flowDefinition,
    }: {
      workflowId: string;
      flowDefinition?: string;
    }) => runWorkflow({ workflowId, flowDefinition }),
    onSuccess: () => {
      // NOTE: runWorkflow ends in a server-side redirect to the run
      // viewer, so this onSuccess normally never runs — the redirect
      // navigates instead. The push below is a fallback for the
      // non-redirect path (e.g. a future non-redirecting action).
      toast.success("Workflow run scheduled", { id: workflowId });
      router.push(`/workflow/runs/${workflowId}`);
    },
    onError: () => {
      toast.error("Something went wrong", { id: workflowId });
    },
  });

  return (
    <Button
      variant="outline"
      size="sm"
      className="flex items-center gap-2"
      disabled={mutation.isPending}
      onClick={() => {
        toast.loading("Scheduling run", { id: workflowId });
        // NOTE — "edges are not defined" bug fix (notes-11 §1.16.3):
        // for a PUBLISHED workflow the live editor flow definition is
        // null, so the run must read the definition saved on the
        // workflow record itself. The server action applies that fix
        // (it falls back to `workflow.definition` when the workflow is
        // published); the definition is still passed here so manual
        // runs of a draft use the current editor state.
        mutation.mutate({ workflowId, flowDefinition });
      }}
    >
      <Play size={16} />
      Run
    </Button>
  );
}
