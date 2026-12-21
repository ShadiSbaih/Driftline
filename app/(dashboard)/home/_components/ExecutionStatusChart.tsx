"use client";

import { Layers } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExecutionStats } from "@/types/analytics";

// NOTE: the tutorial version uses the shadcn `chart` primitive
// (ChartContainer / ChartTooltip / ChartLegend from
// `@/components/ui/chart`), but that primitive is not among the UI
// components being built in parallel, so this version uses plain
// Recharts with the same series config (success = --chart-2,
// failed = --chart-1), the same `type="bump"` stacked areas and the
// same en-US tick formatting. If a `components/ui/chart.tsx` is added
// later, this can be converted back to ChartContainer.
const chartConfig = {
  success: {
    label: "Success",
    color: "hsl(var(--chart-2))",
  },
  failed: {
    label: "Failed",
    color: "hsl(var(--chart-1))",
  },
};

export function ExecutionStatusChart({ data }: { data: ExecutionStats[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-bold">
          <Layers className="size-6 text-primary" />
          Workflow execution status
        </CardTitle>
        <CardDescription>Daily number of successful and failed workflow executions</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart accessibilityLayer data={data} margin={{ top: 20 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
            />
            <Tooltip />
            <Legend />
            <Area
              type="bump"
              dataKey="success"
              name={chartConfig.success.label}
              stackId="a"
              fill={chartConfig.success.color}
              fillOpacity={0.6}
              stroke={chartConfig.success.color}
            />
            <Area
              type="bump"
              dataKey="failed"
              name={chartConfig.failed.label}
              stackId="a"
              fill={chartConfig.failed.color}
              fillOpacity={0.6}
              stroke={chartConfig.failed.color}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default ExecutionStatusChart;
