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
    <div className="flex items-center gap-2 p-2">
      <Icon size={16} />
      <div className="flex justify-between items-center w-full">
        <p className="font-bold">{task.label}</p>
        <div className="flex gap-1 items-center">
          {isEntryPoint && <Badge>Entry Point</Badge>}
          {children}
          <Button
            variant="ghost"
            size="icon"
            className="drag-handle cursor-grab"
          >
            <GripVertical size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
}
