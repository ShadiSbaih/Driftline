"use client";

import { useMutation } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { runWorkflow } from "@/actions/workflows/runWorkflow";
import { useExecutionPlan } from "../hooks/useExecutionPlan";

// Sentinel: validation already toasted its specific message via
// useExecutionPlan, so the mutation error handler must stay silent for it.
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
      // runWorkflow redirects server-side; Next.js surfaces that redirect as
      // a NEXT_REDIRECT error, which means navigation is already in progress.
      if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) return;
      toast.error("Something went wrong");
    },
  });

  return (
    <Button
      variant="default"
      size="sm"
      disabled={executeMutation.isPending}
      onClick={() => executeMutation.mutate()}
    >
      <Play size={16} />
      Execute
    </Button>
  );
}
