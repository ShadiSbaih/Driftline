"use client";

import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { Check, Loader2 } from "lucide-react";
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
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to save workflow",
        { id: "save-workflow" }
      );
    },
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!saveMutation.isPending) saveMutation.mutate();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveMutation]);

  return (
    <Button
      variant="outline"
      size="sm"
      title="Save workflow (Ctrl+S)"
      disabled={saveMutation.isPending}
      aria-busy={saveMutation.isPending || undefined}
      onClick={() => saveMutation.mutate()}
    >
      {saveMutation.isPending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Check size={16} className="stroke-grass-green" />
      )}
      {saveMutation.isPending ? "Saving..." : "Save"}
    </Button>
  );
}
