"use client";

import type { WorkflowTask } from "@/types/task";
import NodeOutput from "./NodeOutput";

export default function NodeOutputs({ task }: { task: WorkflowTask }) {
  if (task.outputs.length === 0) return null;
  return (
    <div className="flex flex-col divide-y divide-border border-t border-border">
      {task.outputs.map((output) => (
        <NodeOutput key={output.name} param={output} />
      ))}
    </div>
  );
}
