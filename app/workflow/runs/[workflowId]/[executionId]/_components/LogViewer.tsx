"use client";

import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { ExecutionLog, LogLevel } from "@/types/log";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function LogViewer({ logs }: { logs: ExecutionLog[] }) {
  return (
    <Card>
      <CardHeader className="rounded-t-card border-b border-border bg-sand-surface/70 py-4 dark:bg-secondary/40">
        <CardTitle className="text-[16px] font-medium">Logs</CardTitle>
        <CardDescription className="text-sm text-muted-gray">
          Logs for this phase
        </CardDescription>
      </CardHeader>
      <CardContent className="py-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Message</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => {
              const level = log.logLevel as LogLevel;
              return (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap text-xs text-muted-gray">
                    {format(new Date(log.timestamp), "HH:mm:ss")}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-xs font-medium",
                      level === "error" && "text-alert-red",
                      level === "info" && "text-link-blue"
                    )}
                  >
                    {level}
                  </TableCell>
                  <TableCell className="text-xs break-all">
                    {log.message}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
