"use client";

import { useMutation } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateWorkflow } from "@/actions/workflows/updateWorkflow";

export default function SaveButton({ workflowId }: { workflowId: string }) {
  const { toObject } = useReactFlow();

  const saveMutation = useMutation({
    mutationFn: async () => {
      const flowDefinition = JSON.stringify(toObject());
      return updateWorkflow({ id: workflowId, definition: flowDefinition });
    },
    onMutate: () => {
      toast.loading("Saving workflow", { id: "save-workflow" });
    },
    onSuccess: () => {
      toast.success("Flow saved successfully", { id: "save-workflow" });
    },
    onError: () => {
      toast.error("Something went wrong", { id: "save-workflow" });
    },
  });

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={saveMutation.isPending}
      onClick={() => saveMutation.mutate()}
    >
      <Check size={16} className="stroke-grass-green" />
      Save
    </Button>
  );
}
