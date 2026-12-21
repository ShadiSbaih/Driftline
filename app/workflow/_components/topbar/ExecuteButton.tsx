"use client";

import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { runWorkflow } from "@/actions/workflows/runWorkflow";
import { useExecutionPlan } from "../hooks/useExecutionPlan";

const INVALID_PLAN = "INVALID_PLAN";

export default function ExecuteButton({ workflowId }: { workflowId: string }) {
  const { toObject } = useReactFlow();
  const { generateExecutionPlan } = useExecutionPlan();

  const executeMutation = useMutation({
    mutationFn: async () => {
      const plan = generateExecutionPlan();
      if (!plan) throw new Error(INVALID_PLAN);
      const flowDefinition = JSON.stringify(toObject());
      return runWorkflow({ workflowId, flowDefinition });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === INVALID_PLAN) return;
      if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) return;
      toast.error(
        error instanceof Error ? error.message : "Failed to execute workflow"
      );
    },
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        if (!executeMutation.isPending) executeMutation.mutate();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [executeMutation]);

  return (
    <Button
      variant="default"
      size="sm"
      title="Execute workflow (Ctrl+Enter)"
      disabled={executeMutation.isPending}
      aria-busy={executeMutation.isPending || undefined}
      onClick={() => executeMutation.mutate()}
    >
      {executeMutation.isPending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Play size={16} />
      )}
      {executeMutation.isPending ? "Starting..." : "Execute"}
    </Button>
  );
}
