"use client";

import { useCallback, useState } from "react";
import { useReactFlow, type Edge } from "@xyflow/react";
import { toast } from "sonner";
import { flowToExecutionPlan } from "@/lib/workflow/executionPlan";
import type { AppNode } from "@/types/appNode";
import type {
  FlowToExecutionPlanValidationError,
  WorkflowExecutionPlan,
} from "@/types/workflow";
import { useFlowValidation } from "../FlowValidationContext";

export function useExecutionPlan() {
  const { getNodes, getEdges } = useReactFlow();
  const { setInvalidInputs, clearInvalidInputs } = useFlowValidation();
  const [executionPlan, setExecutionPlan] =
    useState<WorkflowExecutionPlan | null>(null);

  const handleError = useCallback(
    (error: FlowToExecutionPlanValidationError) => {
      switch (error.type) {
        case "NO_ENTRY_POINT":
          toast.error("No entry point found");
          break;
        case "INVALID_INPUTS":
          toast.error("Not all input values are set");
          if (error.invalidElements) {
            setInvalidInputs(error.invalidElements);
          }
          break;
        default:
          toast.error("Something went wrong");
          break;
      }
    },
    [setInvalidInputs]
  );

  const generateExecutionPlan = useCallback(() => {
    const { executionPlan, error } = flowToExecutionPlan(
      getNodes() as AppNode[],
      getEdges() as Edge[]
    );
    if (error) {
      handleError(error);
      return null;
    }
    clearInvalidInputs();
    setExecutionPlan(executionPlan ?? null);
    return executionPlan ?? null;
  }, [getNodes, getEdges, handleError, clearInvalidInputs]);

  return { handleError, generateExecutionPlan, executionPlan, setExecutionPlan };
}
