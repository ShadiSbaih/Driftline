"use client";

import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { ExecutionLog, LogLevel } from "@/types/log";
import { Badge } from "@/components/ui/badge";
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
      <CardHeader className="flex flex-row items-center justify-between space-y-0 rounded-t-card border-b border-border bg-muted/40 py-3.5">
        <div className="space-y-0.5">
          <CardTitle className="text-[15px] font-medium">Logs</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Logs for this phase
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[11px] font-normal text-muted-foreground">
          {logs.length} {logs.length === 1 ? "log" : "logs"}
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        {logs.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No logs recorded for this phase
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/20">
                <TableHead className="w-[100px] text-xs">Time</TableHead>
                <TableHead className="w-[90px] text-xs">Level</TableHead>
                <TableHead className="text-xs">Message</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => {
                const level = log.logLevel as LogLevel;
                return (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums text-muted-foreground">
                      {format(new Date(log.timestamp), "HH:mm:ss")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "px-2 py-0 text-[10px] font-semibold uppercase tracking-wide",
                          level === "error" && "border-alert-red/30 bg-alert-red/15 text-alert-red",
                          level === "info" && "border-link-blue/30 bg-link-blue/15 text-link-blue"
                        )}
                      >
                        {level}
                      </Badge>
                    </TableCell>
                    <TableCell className="break-words text-xs">
                      {log.message}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
