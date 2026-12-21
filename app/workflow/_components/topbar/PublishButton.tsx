"use client";

import { useMutation } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publishWorkflow } from "@/actions/workflows/publishWorkflow";
import { useExecutionPlan } from "../hooks/useExecutionPlan";

const INVALID_PLAN = "INVALID_PLAN";

// NOTE: the backend's publishWorkflow takes only the workflow id and
// validates the SAVED definition server-side (notes-11 reconstructed it as
// publishWorkflow({ id, flowDefinition }) — the implemented action does not
// accept a flow definition). Save the workflow first so the saved
// definition matches the canvas.
export default function PublishButton({ workflowId }: { workflowId: string }) {
  const { generateExecutionPlan } = useExecutionPlan();

  const publishMutation = useMutation({
    mutationFn: async () => {
      const plan = generateExecutionPlan();
      if (!plan) throw new Error(INVALID_PLAN);
      return publishWorkflow(workflowId);
    },
    onSuccess: () => {
      toast.success("Workflow published");
    },
    onError: (error) => {
      if (error instanceof Error && error.message === INVALID_PLAN) return;
      toast.error("Something went wrong");
    },
  });

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={publishMutation.isPending}
      onClick={() => publishMutation.mutate()}
    >
      <Upload size={16} />
      Publish
    </Button>
  );
}
