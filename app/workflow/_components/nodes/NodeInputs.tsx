"use client";

import type { WorkflowTask } from "@/types/task";
import NodeInput from "./NodeInput";

export default function NodeInputs({
  nodeId,
  task,
}: {
  nodeId: string;
  task: WorkflowTask;
}) {
  return (
    <div className="flex flex-col divide-y divide-border">
      {task.inputs.map((input) => (
        <NodeInput key={input.name} nodeId={nodeId} param={input} />
      ))}
    </div>
  );
}
