"use client";

import { formatDistanceToNow } from "date-fns";
import { datesToDurationString } from "@/lib/helpers/dates";
import PhaseStatusBadge from "./PhaseStatusBadge";

// Loose shape: the viewer is fed by the getWorkflowExecutionWithPhases
// server action, whose Prisma return type is not identical to the
// WorkflowExecution type in types/log.ts (phases may carry no logs here).
export type ExecutionLabelData = {
  status: string;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
};

export default function ExecutionLabel({
  execution,
}: {
  execution: ExecutionLabelData;
}) {
  const startedAt = execution.startedAt ?? execution.createdAt;
  const duration = datesToDurationString(execution.startedAt, execution.completedAt);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 items-center">
        <p className="text-sm text-muted-foreground">Status</p>
        <PhaseStatusBadge status={execution.status} />
      </div>
      <div className="flex gap-2 items-center">
        <p className="text-sm text-muted-foreground">Started at</p>
        <p className="text-sm">
          {formatDistanceToNow(new Date(startedAt), { addSuffix: true })}
        </p>
      </div>
      <div className="flex gap-2 items-center">
        <p className="text-sm text-muted-foreground">Duration</p>
        <p className="text-sm">{duration}</p>
      </div>
    </div>
  );
}
