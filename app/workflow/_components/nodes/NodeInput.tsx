"use client";

import { useCallback } from "react";
import { Handle, Position, useEdges, useReactFlow, type Edge } from "@xyflow/react";
import { cn } from "@/lib/utils";
import type { AppNode } from "@/types/appNode";
import type { TaskParam } from "@/types/task";
import NodeParamField from "./param/NodeParamField";
import { useFlowValidation } from "../FlowValidationContext";
import { colorForHandle } from "./Common";

export default function NodeInput({
  nodeId,
  param,
}: {
  nodeId: string;
  param: TaskParam;
}) {
  const edges = useEdges();
  const { getNode, updateNodeData } = useReactFlow<AppNode, Edge>();
  const { invalidInputs } = useFlowValidation();

  const isConnected = edges.some(
    (edge) => edge.target === nodeId && edge.targetHandle === param.name
  );

  const node = getNode(nodeId);
  const inputs = (node?.data.inputs ?? {}) as Record<string, string>;
  const value = inputs[param.name] ?? "";

  const isInvalid = invalidInputs.some(
    (invalid) =>
      invalid.nodeId === nodeId && invalid.inputs.includes(param.name)
  );

  const updateValue = useCallback(
    (newValue: string) => {
      const currentNode = getNode(nodeId);
      if (!currentNode) return;
      updateNodeData(nodeId, {
        inputs: {
          ...((currentNode.data.inputs ?? {}) as Record<string, string>),
          [param.name]: newValue,
        },
      });
    },
    [getNode, updateNodeData, nodeId, param.name]
  );

  return (
    <div className="relative flex w-full justify-start bg-secondary p-3">
      {!param.hideHandle && (
        <Handle
          type="target"
          position={Position.Left}
          id={param.name}
          title={`${param.name} (${param.type})`}
          isConnectable={!isConnected}
          className={cn(
            "!h-4 !w-4 !-left-2 !cursor-crosshair !border-2 !border-background transition-transform hover:scale-125",
            colorForHandle[param.type] ?? "!bg-muted-foreground"
          )}
        />
      )}
      <div className="min-w-0 flex-1">
        <NodeParamField
          param={param}
          value={value}
          updateValue={updateValue}
          disabled={isConnected}
          isInvalid={isInvalid}
        />
      </div>
    </div>
  );
}
