"use client";

import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";
import type { WorkflowTask } from "@/types/task";
import { Badge } from "@/components/ui/badge";

export default function NodeHeader({
  task,
  isEntryPoint,
  children,
}: {
  task: WorkflowTask;
  isEntryPoint: boolean;
  children?: ReactNode;
}) {
  const Icon = task.icon;
  return (
    <div className="drag-handle flex cursor-grab select-none items-center gap-2 border-b border-border px-3 py-2 active:cursor-grabbing">
      <Icon size={16} className="shrink-0 text-heading-charcoal dark:text-foreground" />
      <div className="flex w-full min-w-0 items-center justify-between gap-2">
        <p className="truncate text-[13px] font-medium text-heading-charcoal dark:text-foreground">
          {task.label}
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <div className="nodrag nopan flex items-center gap-1">
            {isEntryPoint && (
              <Badge className="bg-honey text-ink-black hover:bg-honey">Entry Point</Badge>
            )}
            {children}
          </div>
          <GripVertical
            size={14}
            aria-hidden="true"
            className="shrink-0 text-muted-foreground"
          />
        </div>
      </div>
    </div>
  );
}
