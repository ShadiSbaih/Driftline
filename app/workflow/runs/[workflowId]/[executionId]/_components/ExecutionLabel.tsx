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
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">Status</p>
        <PhaseStatusBadge status={execution.status} />
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">Started</p>
        <p className="text-xs font-medium">
          {formatDistanceToNow(new Date(startedAt), { addSuffix: true })}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">Duration</p>
        <p className="text-xs font-medium tabular-nums">{duration ?? "—"}</p>
      </div>
    </div>
  );
}
