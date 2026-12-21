"use client";

import { useMutation } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publishWorkflow } from "@/actions/workflows/publishWorkflow";
import { updateWorkflow } from "@/actions/workflows/updateWorkflow";
import { useExecutionPlan } from "../hooks/useExecutionPlan";

const INVALID_PLAN = "INVALID_PLAN";

export default function PublishButton({ workflowId }: { workflowId: string }) {
  const { generateExecutionPlan } = useExecutionPlan();
  const { toObject } = useReactFlow();

  const publishMutation = useMutation({
    mutationFn: async () => {
      const plan = generateExecutionPlan();
      if (!plan) throw new Error(INVALID_PLAN);
      // Save the live canvas first so publishWorkflow validates the latest edits.
      await updateWorkflow({
        id: workflowId,
        definition: JSON.stringify(toObject()),
      });
      return publishWorkflow(workflowId);
    },
    onSuccess: () => {
      toast.success("Workflow published", { id: "publish-workflow" });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === INVALID_PLAN) return;
      toast.error(
        error instanceof Error ? error.message : "Failed to publish workflow",
        { id: "publish-workflow" }
      );
    },
  });

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={publishMutation.isPending}
      aria-busy={publishMutation.isPending || undefined}
      onClick={() => publishMutation.mutate()}
    >
      {publishMutation.isPending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Upload size={16} />
      )}
      {publishMutation.isPending ? "Publishing..." : "Publish"}
    </Button>
  );
}
