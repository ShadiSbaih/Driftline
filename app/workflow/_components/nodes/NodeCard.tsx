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

  const handleDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, button, [contenteditable='true']")) {
      return;
    }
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
        "flex w-[340px] cursor-default flex-col rounded-card border border-border bg-card text-xs surface-inset transition-colors hover:border-heading-charcoal/40 dark:hover:border-foreground/30",
        selected && "border-ink-black ring-1 ring-ink-black dark:border-foreground dark:ring-foreground",
        hasInvalidInputs && "border-alert-red ring-2 ring-alert-red"
      )}
    >
      {children}
    </div>
  );
}
