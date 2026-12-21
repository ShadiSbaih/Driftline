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
        title={`${param.name} (${param.type})`}
        className={cn(
          "!h-4 !w-4 !-right-2 !cursor-crosshair !border-2 !border-background transition-transform hover:scale-125",
          colorForHandle[param.type]
        )}
      />
    </div>
  );
}
