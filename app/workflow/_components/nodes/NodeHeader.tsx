"use client";

import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";
import type { WorkflowTask } from "@/types/task";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
    <div className="flex items-center gap-2 border-b border-border px-3 py-2">
      <Icon size={16} className="text-heading-charcoal dark:text-foreground" />
      <div className="flex w-full items-center justify-between">
        <p className="text-[13px] font-medium text-heading-charcoal dark:text-foreground">
          {task.label}
        </p>
        <div className="flex items-center gap-1">
          {isEntryPoint && (
            <Badge className="bg-honey text-ink-black hover:bg-honey">Entry Point</Badge>
          )}
          {children}
          <Button
            variant="ghost"
            size="icon"
            className="drag-handle h-7 w-7 cursor-grab"
          >
            <GripVertical size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
