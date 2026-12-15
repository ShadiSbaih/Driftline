"use client";

import type { ReactNode } from "react";
import { useReactFlow } from "@xyflow/react";
import { cn } from "@/lib/utils";
import { useFlowValidation } from "../FlowValidationContext";

export default function NodeCard({
  nodeId,
  selected,
  children,
}: {
  nodeId: string;
  selected: boolean;
  children: ReactNode;
}) {
  const { getNode, setCenter } = useReactFlow();
  const { invalidInputs } = useFlowValidation();

  const hasInvalidInputs = invalidInputs.some(
    (invalid) => invalid.nodeId === nodeId
  );

  const handleDoubleClick = () => {
    const node = getNode(nodeId);
    if (!node) return;
    const x = node.position.x + (node.measured?.width ?? 0) / 2;
    const y = node.position.y + (node.measured?.height ?? 0) / 2;
    setCenter(x, y, { zoom: 1, duration: 500 });
  };

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className={cn(
        "rounded-md cursor-pointer bg-background border-2 border-separate w-[420px] text-xs gap-1 flex flex-col",
        selected && "border-primary",
        hasInvalidInputs && "border-destructive border-2"
      )}
    >
      {children}
    </div>
  );
}
