"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  FileText,
  Table as TableIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

type ParsedValue =
  | { kind: "json"; raw: string; pretty: string; value: unknown; rows: Record<string, unknown>[] | null }
  | { kind: "html"; raw: string }
  | { kind: "text"; raw: string };

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isObjectRowArray(value: unknown): value is Record<string, unknown>[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => item !== null && typeof item === "object" && !Array.isArray(item))
  );
}

function extractTableRows(value: unknown): Record<string, unknown>[] | null {
  if (isObjectRowArray(value)) return value;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const arrayValues = Object.values(value as Record<string, unknown>).filter(isObjectRowArray);
    if (arrayValues.length === 1) return arrayValues[0];
  }
  return null;
}

function parseValue(input: unknown): ParsedValue {
  if (input === null || input === undefined) {
    return { kind: "text", raw: "" };
  }
  if (typeof input === "object") {
    const pretty = JSON.stringify(input, null, 2);
    return {
      kind: "json",
      raw: pretty,
      pretty,
      value: input,
      rows: extractTableRows(input),
    };
  }
  const raw = String(input);
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return {
          kind: "json",
          raw,
          pretty: JSON.stringify(parsed, null, 2),
          value: parsed,
          rows: extractTableRows(parsed),
        };
      }
    } catch {
      // Not valid JSON — fall through to HTML / plain text.
    }
  }
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed) || /<\/(div|body|head|p|a|span)>/i.test(trimmed)) {
    return { kind: "html", raw };
  }
  return { kind: "text", raw };
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function rowsToCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [columns.map(escape).join(","), ...rows.map((r) => columns.map((c) => escape(r[c])).join(","))].join("\n");
}

function ParamRow({
  name,
  rawValue,
  preferCollapsed,
}: {
  name: string;
  rawValue: unknown;
  preferCollapsed?: boolean;
}) {
  const parsed = useMemo(() => parseValue(rawValue), [rawValue]);
  const isLong = parsed.raw.length > 260 || parsed.raw.split("\n").length > 6;
  const [expanded, setExpanded] = useState(!(preferCollapsed && isLong) && !isLong);
  const [viewMode, setViewMode] = useState<"table" | "json">(
    parsed.kind === "json" && parsed.rows ? "table" : "json"
  );
  const [copied, setCopied] = useState(false);

  const columns = useMemo(() => {
    if (parsed.kind !== "json" || !parsed.rows) return [];
    return Array.from(new Set(parsed.rows.flatMap((row) => Object.keys(row))));
  }, [parsed]);

  const byteSize = useMemo(() => new Blob([parsed.raw]).size, [parsed.raw]);
  const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "output";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(parsed.kind === "json" ? parsed.pretty : parsed.raw);
      setCopied(true);
      toast.success(`Copied "${name}"`);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDownload = () => {
    if (parsed.kind === "json" && viewMode === "table" && parsed.rows) {
      triggerDownload(`${safeName}.csv`, rowsToCsv(parsed.rows, columns), "text/csv;charset=utf-8");
      return;
    }
    if (parsed.kind === "json") {
      triggerDownload(`${safeName}.json`, parsed.pretty, "application/json;charset=utf-8");
      return;
    }
    if (parsed.kind === "html") {
      triggerDownload(`${safeName}.html`, parsed.raw, "text/html;charset=utf-8");
      return;
    }
    triggerDownload(`${safeName}.txt`, parsed.raw, "text/plain;charset=utf-8");
  };

  const badgeLabel =
    parsed.kind === "json"
      ? parsed.rows
        ? `JSON · ${parsed.rows.length} rows`
        : "JSON"
      : parsed.kind === "html"
        ? `HTML · ${formatSize(byteSize)}`
        : parsed.raw.length > 80
          ? `TEXT · ${formatSize(byteSize)}`
          : "TEXT";

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          {parsed.kind === "json" ? (
            <Code2 className="size-3.5 shrink-0 text-honey" />
          ) : (
            <FileText className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate text-sm font-medium text-heading-charcoal dark:text-foreground">
            {name}
          </span>
          <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal text-muted-foreground">
            {badgeLabel}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          {parsed.kind === "json" && parsed.rows && (
            <div className="mr-1 flex overflow-hidden rounded-md border border-border">
              <button
                type="button"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === "table"
                    ? "bg-foreground text-background"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <TableIcon className="size-3" />
                Table
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "json"}
                onClick={() => setViewMode("json")}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === "json"
                    ? "bg-foreground text-background"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <Code2 className="size-3" />
                JSON
              </button>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 gap-1 px-2 text-xs"
            title="Copy value"
          >
            {copied ? <Check className="size-3.5 text-mint" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          {parsed.raw.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              className="h-7 gap-1 px-2 text-xs"
              title={parsed.kind === "json" && viewMode === "table" ? "Download CSV" : "Download file"}
            >
              <Download className="size-3.5" />
              {parsed.kind === "json" && viewMode === "table"
                ? "CSV"
                : parsed.kind === "json"
                  ? "JSON"
                  : parsed.kind === "html"
                    ? "HTML"
                    : "TXT"}
            </Button>
          )}
          {isLong && (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="h-7 gap-1 px-2 text-xs"
            >
              {expanded ? (
                <>
                  <ChevronUp className="size-3.5" />
                  Collapse
                </>
              ) : (
                <>
                  <ChevronDown className="size-3.5" />
                  Expand
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <div className="p-3">
        {parsed.raw.length === 0 ? (
          <p className="text-xs italic text-muted-foreground">Empty</p>
        ) : parsed.kind === "json" && viewMode === "table" && parsed.rows ? (
          <div className="max-h-[360px] overflow-auto rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-10 text-xs">#</TableHead>
                  {columns.map((col) => (
                    <TableHead key={col} className="whitespace-nowrap text-xs font-semibold">
                      {col}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsed.rows.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {idx + 1}
                    </TableCell>
                    {columns.map((col) => {
                      const val = row[col];
                      const display =
                        val === null || val === undefined
                          ? "—"
                          : typeof val === "object"
                            ? JSON.stringify(val)
                            : String(val);
                      return (
                        <TableCell key={col} className="max-w-[360px] break-words text-xs">
                          {display}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : parsed.kind === "text" && !isLong ? (
          <p className="select-text break-words font-mono text-sm text-foreground">
            {parsed.raw}
          </p>
        ) : (
          <div className="relative">
            <pre
              className={`overflow-auto rounded-md border border-border/60 bg-muted/30 p-3 font-mono text-xs leading-relaxed text-foreground ${
                expanded ? "max-h-[420px]" : "max-h-[96px] overflow-hidden"
              }`}
            >
              {parsed.kind === "json" ? parsed.pretty : parsed.raw}
            </pre>
            {isLong && !expanded && (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="mt-2 w-full rounded-md border border-dashed border-border bg-muted/30 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                Show full value ({formatSize(byteSize)})
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ParameterViewer({
  title,
  subtitle,
  params,
  preferCollapsed = false,
}: {
  title: string;
  subtitle: string;
  params: Record<string, unknown> | null | undefined;
  preferCollapsed?: boolean;
}) {
  const entries = Object.entries(params ?? {});
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 rounded-t-card border-b border-border bg-muted/40 py-3.5">
        <div className="space-y-0.5">
          <CardTitle className="text-[15px] font-medium">{title}</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {subtitle}
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[11px] font-normal text-muted-foreground">
          {entries.length} {entries.length === 1 ? "item" : "items"}
        </Badge>
      </CardHeader>
      <CardContent className="p-4">
        {entries.length === 0 ? (
          <p className="py-2 text-center text-xs text-muted-foreground">
            No parameters generated by this phase
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {entries.map(([key, value]) => (
              <ParamRow
                key={key}
                name={key}
                rawValue={value}
                preferCollapsed={preferCollapsed}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
