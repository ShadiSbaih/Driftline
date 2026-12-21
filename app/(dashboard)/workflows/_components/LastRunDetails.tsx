import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Workflow } from "@/types/workflow";

const lastRunStatusColors: Record<string, string> = {
  COMPLETED: "bg-mint text-ink-black",
  FAILED: "bg-alert-red text-white",
  RUNNING: "bg-sky-blue text-ink-black",
  PENDING: "bg-honey text-ink-black",
};

export default function LastRunDetails({
  workflow,
}: {
  workflow: Workflow;
}) {
  const { lastRunAt, lastRunStatus, lastRunId, nextRunAt } = workflow;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-sand-surface/60 px-5 py-2.5 text-sm dark:bg-secondary/40">
      <div className="flex flex-wrap items-center gap-2">
        {lastRunAt ? (
          <>
            <Link
              href={
                lastRunId
                  ? `/workflow/runs/${workflow.id}/${lastRunId}`
                  : `/workflow/runs/${workflow.id}`
              }
              title={new Date(lastRunAt).toLocaleString()}
              suppressHydrationWarning
              className="text-body-brown underline-offset-4 hover:text-ember-orange hover:underline dark:text-muted-foreground"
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
            <Link
              href={`/workflow/runs/${workflow.id}`}
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              History
            </Link>
          </>
        ) : (
          <span className="text-muted-foreground">No runs yet</span>
        )}
      </div>
      {nextRunAt && (
        <div
          className="flex items-center gap-1.5 text-muted-foreground"
          title={new Date(nextRunAt).toUTCString()}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span suppressHydrationWarning>
            Next run at {format(nextRunAt, "PPp")}
          </span>
        </div>
      )}
    </div>
  );
}
