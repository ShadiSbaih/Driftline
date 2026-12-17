"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { getWorkflowExecutions } from "@/actions/workflows/getWorkflowExecutions";
import { datesToDurationString } from "@/lib/helpers/dates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Loose row shape: the getWorkflowExecutions Prisma rows carry no `phases`,
// so the table does not depend on the full WorkflowExecution type.
export type ExecutionRow = {
  id: string;
  status: string;
  trigger: string;
  createdAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
};

const indicatorColors: Record<string, string> = {
  RUNNING: "bg-yellow-500",
  COMPLETED: "bg-emerald-500",
  FAILED: "bg-red-500",
  PENDING: "bg-slate-400",
};

export default function ExecutionsTable({
  workflowId,
  initialData,
}: {
  workflowId: string;
  initialData: ExecutionRow[];
}) {
  const router = useRouter();

  const query = useQuery({
    queryKey: ["executions", workflowId],
    initialData,
    queryFn: () => getWorkflowExecutions(workflowId),
    refetchInterval: 5000,
  });

  const executions = (query.data ?? []) as ExecutionRow[];

  return (
    <div className="w-full overflow-auto p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Status</TableHead>
            <TableHead>Trigger</TableHead>
            <TableHead>Started at</TableHead>
            <TableHead>Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {executions.map((execution) => {
            const dotColor =
              indicatorColors[execution.status.toUpperCase()] ?? "bg-slate-400";
            return (
              <TableRow
                key={execution.id}
                className="cursor-pointer"
                onClick={() =>
                  router.push(`/workflow/runs/${workflowId}/${execution.id}`)
                }
              >
                <TableCell>
                  <div className="flex gap-2 items-center">
                    <div className={`w-2 h-2 rounded-full ${dotColor}`} />
                    <Badge variant="outline">{execution.status}</Badge>
                  </div>
                </TableCell>
                <TableCell>{execution.trigger}</TableCell>
                <TableCell>
                  {formatDistanceToNow(new Date(execution.startedAt ?? execution.createdAt), {
                    addSuffix: true,
                  })}
                </TableCell>
                <TableCell>
                  {datesToDurationString(execution.startedAt, execution.completedAt)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
