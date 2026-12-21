import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Workflow } from "@/types/workflow";

const lastRunStatusColors: Record<string, string> = {
  COMPLETED: "bg-green-500 text-white",
  FAILED: "bg-red-500 text-white",
  RUNNING: "bg-blue-500 text-white",
};

export default function LastRunDetails({
  workflow,
}: {
  workflow: Workflow;
}) {
  const { lastRunAt, lastRunStatus, lastRunId, nextRunAt } = workflow;

  return (
    <div className="px-4 py-2 flex items-center justify-between text-sm border-t">
      <div className="flex items-center gap-2">
        {lastRunAt ? (
          <>
            <Link
              href={
                lastRunId
                  ? `/workflow/runs/${workflow.id}/${lastRunId}`
                  : `/workflow/runs/${workflow.id}`
              }
              className="hover:underline text-muted-foreground"
            >
              Last run{" "}
              {formatDistanceToNow(lastRunAt, { addSuffix: true })}
            </Link>
            {lastRunStatus && (
              <Badge
                className={
                  lastRunStatusColors[lastRunStatus] ??
                  "bg-muted text-muted-foreground"
                }
              >
                {lastRunStatus}
              </Badge>
            )}
          </>
        ) : (
          <span className="text-muted-foreground">No runs yet</span>
        )}
      </div>
      {nextRunAt && (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>Next run at {format(nextRunAt, "PPpp")}</span>
        </div>
      )}
    </div>
  );
}
