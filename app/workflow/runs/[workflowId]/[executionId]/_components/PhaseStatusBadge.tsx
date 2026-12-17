"use client";

import { Badge } from "@/components/ui/badge";

// NOTE (narrator's caveat, notes-11): the tutorial casts a workflow status
// here. This is a proper phase badge instead: it maps the phase's own
// status string to a badge variant, normalising the lowercase /
// space-separated values the executor writes ("completed", "failed",
// "in progress", "pending") as well as the uppercase enum-style values.
const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  COMPLETED: "default",
  RUNNING: "secondary",
  IN_PROGRESS: "secondary",
  FAILED: "destructive",
  PENDING: "outline",
  CREATED: "outline",
};

export default function PhaseStatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase().replace(/[\s-]+/g, "_");
  const variant = statusVariants[normalized] ?? "outline";
  return <Badge variant={variant}>{status}</Badge>;
}
