"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { RefreshCw } from "lucide-react";
import { getWorkflowExecutions } from "@/actions/workflows/getWorkflowExecutions";
import { datesToDurationString } from "@/lib/helpers/dates";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import PhaseStatusBadge from "../[executionId]/_components/PhaseStatusBadge";

export type ExecutionRow = {
  id: string;
  status: string;
  trigger: string;
  createdAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
};

const FILTERS = ["ALL", "COMPLETED", "FAILED", "RUNNING"] as const;

export default function ExecutionsTable({
  workflowId,
  initialData,
}: {
  workflowId: string;
  initialData: ExecutionRow[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<(typeof FILTERS)[number]>("ALL");

  const query = useQuery({
    queryKey: ["executions", workflowId],
    initialData,
    queryFn: () => getWorkflowExecutions(workflowId),
    refetchInterval: (q) =>
      (q.state.data as ExecutionRow[] | undefined)?.some(
        (r) => r.status === "RUNNING" || r.status === "PENDING"
      )
        ? 4000
        : false,
  });

  const executions = (query.data ?? []) as ExecutionRow[];
  const filtered =
    statusFilter === "ALL"
      ? executions
      : executions.filter((e) => e.status.toUpperCase() === statusFilter);

  return (
    <div className="flex w-full flex-col gap-3 overflow-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <Button
              key={f}
              variant={statusFilter === f ? "secondary" : "ghost"}
              size="sm"
              className="h-7 px-3 text-xs capitalize"
              onClick={() => setStatusFilter(f)}
            >
              {f === "ALL" ? `All (${executions.length})` : f.toLowerCase()}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2.5 text-xs"
          disabled={query.isFetching}
          onClick={() => query.refetch()}
        >
          <RefreshCw className={`size-3.5 ${query.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>
      <div className="overflow-auto rounded-card border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead>Run</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Trigger</TableHead>
              <TableHead>Started at</TableHead>
              <TableHead>Duration</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-xs text-muted-foreground">
                  No matching executions found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((execution) => {
                const href = `/workflow/runs/${workflowId}/${execution.id}`;
                const startedAt = new Date(execution.startedAt ?? execution.createdAt);
                return (
                  <TableRow
                    key={execution.id}
                    className="cursor-pointer transition-colors hover:bg-muted/40"
                    onClick={() => router.push(href)}
                  >
                    <TableCell className="font-mono text-xs">
                      <Link
                        href={href}
                        onClick={(e) => e.stopPropagation()}
                        className="underline-offset-4 hover:text-ember-orange hover:underline"
                      >
                        #{execution.id.slice(-8)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <PhaseStatusBadge status={execution.status} />
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px] font-normal">
                        {execution.trigger}
                      </Badge>
                    </TableCell>
                    <TableCell
                      title={startedAt.toLocaleString()}
                      suppressHydrationWarning
                      className="text-xs text-muted-foreground"
                    >
                      {formatDistanceToNow(startedAt, { addSuffix: true })}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums">
                      {datesToDurationString(execution.startedAt, execution.completedAt) ?? "—"}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
