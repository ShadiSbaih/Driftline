"use client";

import type { WorkflowTask } from "@/types/task";
import NodeOutput from "./NodeOutput";

export default function NodeOutputs({ task }: { task: WorkflowTask }) {
  return (
    <div className="flex flex-col divide-y gap-1">
      {task.outputs.map((output) => (
        <NodeOutput key={output.name} param={output} />
      ))}
    </div>
  );
}
