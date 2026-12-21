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
        "flex w-[420px] cursor-pointer flex-col gap-1 rounded-card border border-border bg-card text-xs surface-inset",
        selected && "border-ink-black ring-1 ring-ink-black dark:border-foreground dark:ring-foreground",
        hasInvalidInputs && "border-2 border-alert-red"
      )}
    >
      {children}
    </div>
  );
}
