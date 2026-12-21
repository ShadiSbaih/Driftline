"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  COMPLETED: "border-transparent bg-mint text-ink-black hover:bg-mint",
  RUNNING: "border-transparent bg-sky-blue text-ink-black hover:bg-sky-blue",
  IN_PROGRESS: "border-transparent bg-sky-blue text-ink-black hover:bg-sky-blue",
  FAILED: "border-transparent bg-alert-red text-white hover:bg-alert-red",
  PENDING: "border-transparent bg-honey text-ink-black hover:bg-honey",
  CREATED: "border-border bg-card text-heading-charcoal dark:text-foreground",
};

export default function PhaseStatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase().replace(/[\s-]+/g, "_");
  const style = statusStyles[normalized];
  return (
    <Badge variant="outline" className={cn(style)}>
      {status}
    </Badge>
  );
}
