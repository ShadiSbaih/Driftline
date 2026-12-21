"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyStateArt } from "@/components/StorybookAccents";
import type { ExecutionStats } from "@/types/analytics";

function formatIsoDate(value: string): string {
  const parts = String(value).split("-").map(Number);
  if (parts.length === 3 && parts.every(Number.isFinite)) {
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

const chartConfig = {
  success: {
    label: "Success",
    color: "#00c978",
  },
  failed: {
    label: "Failed",
    color: "#ff3e00",
  },
};

export function ExecutionStatusChart({ data }: { data: ExecutionStats[] }) {
  const hasExecutions = data.some((d) => d.success > 0 || d.failed > 0);

  return (
    <Card className="p-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2.5 text-[23px] font-medium leading-[1.15] tracking-[-0.019em]">
          <span className="flex size-8 items-center justify-center rounded-full bg-sand-surface dark:bg-secondary">
            <Layers className="size-4 text-ink-black dark:text-foreground" />
          </span>
          Workflow execution status
        </CardTitle>
        <CardDescription className="text-[15px] text-body-brown dark:text-muted-foreground">
          Daily number of successful and failed workflow executions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!hasExecutions ? (
          <div className="flex h-[220px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-stone-border bg-background text-center dark:border-border">
            <EmptyStateArt variant="chart" />
            <p className="text-[16px] font-medium text-heading-charcoal dark:text-foreground">
              No executions in this period
            </p>
            <p className="text-sm text-muted-foreground">
              Run a workflow to see daily success and failure trends here.
            </p>
            <Link
              href="/workflows"
              className={buttonVariants({ variant: "link", size: "sm" })}
            >
              Open workflows
            </Link>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart accessibilityLayer data={data} margin={{ top: 20 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                tickFormatter={formatIsoDate}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={28}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <Tooltip
                labelFormatter={(label) => formatIsoDate(String(label))}
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "10px",
                  boxShadow: "none",
                  color: "hsl(var(--popover-foreground))",
                }}
              />
              <Legend />
              <Area
                type="bump"
                dataKey="success"
                name={chartConfig.success.label}
                stackId="a"
                fill={chartConfig.success.color}
                fillOpacity={0.28}
                stroke={chartConfig.success.color}
                strokeWidth={2}
              />
              <Area
                type="bump"
                dataKey="failed"
                name={chartConfig.failed.label}
                stackId="a"
                fill={chartConfig.failed.color}
                fillOpacity={0.24}
                stroke={chartConfig.failed.color}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default ExecutionStatusChart;
