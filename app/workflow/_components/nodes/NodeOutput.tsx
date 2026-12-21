"use client";

import { Handle, Position } from "@xyflow/react";
import { cn } from "@/lib/utils";
import type { TaskParam } from "@/types/task";
import { colorForHandle } from "./Common";

export default function NodeOutput({ param }: { param: TaskParam }) {
  return (
    <div className="flex justify-end relative p-3 bg-secondary w-full">
      <p className="text-xs text-muted-foreground">{param.name}</p>
      <Handle
        type="source"
        position={Position.Right}
        id={param.name}
        className={cn(
          "!w-4 !h-4 !border-2 !border-background !-right-2",
          colorForHandle[param.type]
        )}
      />
    </div>
  );
}
