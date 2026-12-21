"use client";

import type { ParamProps } from "./ParamProps";

// A browser instance can't live in JSON, so there is nothing to type in —
// the value arrives from a connected node at run time.
export default function BrowserInstanceParam({ param }: ParamProps) {
  return <p className="text-xs text-muted-foreground">{param.name}</p>;
}
