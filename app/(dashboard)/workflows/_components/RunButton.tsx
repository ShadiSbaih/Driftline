"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Play } from "lucide-react";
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
  const toastId = `run-workflow-${workflowId}`;

  useEffect(() => {
    return () => {
      toast.dismiss(toastId);
    };
  }, [toastId]);

  const mutation = useMutation({
    mutationFn: ({
      workflowId,
      flowDefinition,
    }: {
      workflowId: string;
      flowDefinition?: string;
    }) => runWorkflow({ workflowId, flowDefinition }),
    onSuccess: () => {
      toast.success("Workflow run scheduled", { id: toastId });
      router.push(`/workflow/runs/${workflowId}`);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to run workflow",
        { id: toastId }
      );
    },
  });

  return (
    <Button
      variant="outline"
      size="sm"
      className="flex items-center gap-2"
      disabled={mutation.isPending}
      aria-busy={mutation.isPending || undefined}
      onClick={() => {
        toast.loading("Scheduling run", { id: toastId });
        mutation.mutate({ workflowId, flowDefinition });
      }}
    >
      {mutation.isPending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Play size={16} />
      )}
      {mutation.isPending ? "Starting..." : "Run"}
    </Button>
  );
}
