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
      <CardHeader className="rounded-lg rounded-b-none border-b py-4 bg-muted">
        <CardTitle className="text-base">Logs</CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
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
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {format(new Date(log.timestamp), "HH:mm:ss")}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-xs",
                      level === "error" && "text-red-500",
                      level === "info" && "text-primary"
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
