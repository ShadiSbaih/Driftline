"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { getWorkflowExecutionWithPhases } from "@/actions/workflows/getWorkflowExecutionWithPhases";
import { getWorkflowPhaseDetails } from "@/actions/workflows/getWorkflowPhaseDetails";
import { datesToDurationString } from "@/lib/helpers/dates";
import type { ExecutionPhase } from "@/types/log";
import ExecutionLabel from "./ExecutionLabel";
import PhaseStatusBadge from "./PhaseStatusBadge";
import ParameterViewer from "./ParameterViewer";
import LogViewer from "./LogViewer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type ExecutionWithPhases = Awaited<
  ReturnType<typeof getWorkflowExecutionWithPhases>
>;

function parseParams(json: string | null | undefined): Record<string, unknown> {
  if (!json) return {};
  try {
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
  } catch {
    // Not JSON — surface it as a single raw value.
    return { value: json };
  }
  return {};
}

export default function ExecutionViewer({
  initialData,
}: {
  initialData: NonNullable<ExecutionWithPhases>;
}) {
  const [selectedPhase, setSelectedPhase] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["execution", initialData.id],
    initialData,
    queryFn: () => getWorkflowExecutionWithPhases(initialData.id),
    refetchInterval: (query) =>
      query.state.data?.status === "RUNNING" ? 1000 : false,
  });

  const isRunning = query.data?.status === "RUNNING";
  const execution = query.data ?? initialData;
  const phases = (execution.phases ?? []) as unknown as ExecutionPhase[];
  const completedCount = phases.filter((p) => p.status === "COMPLETED").length;

  useEffect(() => {
    if (phases.length === 0) return;
    if (isRunning) {
      const running = [...phases]
        .filter((phase) => phase.status === "RUNNING")
        .toSorted(
          (a, b) =>
            new Date(b.startedAt ?? 0).getTime() -
            new Date(a.startedAt ?? 0).getTime()
        );
      if (running.length > 0) setSelectedPhase(running[0].id);
      return;
    }
    if (selectedPhase === null) {
      const completed = [...phases].toSorted(
        (a, b) =>
          new Date(b.completedAt ?? 0).getTime() -
          new Date(a.completedAt ?? 0).getTime()
      );
      if (completed.length > 0) setSelectedPhase(completed[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data, isRunning]);

  const phaseDetails = useQuery({
    queryKey: ["phase-details", selectedPhase],
    enabled: selectedPhase !== null,
    queryFn: () => getWorkflowPhaseDetails(selectedPhase!),
    refetchInterval: isRunning ? 1000 : false,
  });

  const selectedPhaseData = phases.find((phase) => phase.id === selectedPhase);

  const handleExportRun = () => {
    const payload = {
      id: execution.id,
      workflowId: execution.workflowId,
      status: execution.status,
      trigger: execution.trigger,
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      phases: phases.map((phase) => ({
        number: phase.number,
        name: phase.name,
        status: phase.status,
        startedAt: phase.startedAt,
        completedAt: phase.completedAt,
        inputs: parseParams(phase.inputs),
        outputs: parseParams(phase.outputs),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `driftline-run-${execution.id.slice(-8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden md:flex-row">
      <aside className="flex max-h-[260px] w-full shrink-0 flex-col overflow-hidden border-b border-border bg-muted/10 md:max-h-none md:w-[300px] md:min-w-[300px] md:border-b-0 md:border-r">
        <div className="p-4">
          <ExecutionLabel execution={execution} />
          <Button
            variant="outline"
            size="sm"
            className="mt-4 w-full gap-2"
            onClick={handleExportRun}
          >
            <Download className="size-3.5" />
            Export Run JSON
          </Button>
        </div>
        <Separator />
        <div className="flex items-center justify-between px-4 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Phases
          </p>
          <span className="text-xs text-muted-foreground tabular-nums">
            {completedCount}/{phases.length}
          </span>
        </div>
        <Separator />
        <div className="flex flex-1 flex-col gap-1.5 overflow-auto p-2.5">
          {phases.map((phase, index) => {
            const phaseDuration = datesToDurationString(phase.startedAt, phase.completedAt);
            const active = selectedPhase === phase.id;
            return (
              <button
                key={phase.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => setSelectedPhase(phase.id)}
                className={`flex w-full flex-col gap-1.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-foreground/25 bg-card surface-inset"
                    : "border-transparent hover:bg-muted/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Badge variant="outline" className="shrink-0 px-1.5 py-0 text-[10px] tabular-nums">
                      {index + 1}
                    </Badge>
                    <p className="truncate text-xs font-medium text-foreground">
                      {phase.name}
                    </p>
                  </div>
                  <PhaseStatusBadge status={phase.status} />
                </div>
                {phaseDuration && (
                  <p className="pl-7 text-[11px] text-muted-foreground tabular-nums">
                    Duration: {phaseDuration}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 overflow-auto bg-background">
        {!selectedPhase && (
          <div className="flex w-full flex-col items-center justify-center gap-3 p-8 text-center">
            {isRunning && <Loader2 className="size-8 animate-spin text-muted-foreground" />}
            <p className="text-sm text-muted-foreground">
              {isRunning ? "Workflow is starting..." : "Select a phase to inspect its results"}
            </p>
          </div>
        )}
        {selectedPhase && selectedPhaseData && (
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4 sm:p-5">
            {isRunning && (
              <div className="flex items-center gap-2.5 rounded-card border border-sky-blue/40 bg-sky-blue/10 px-3.5 py-2 text-xs text-foreground">
                <Loader2 className="size-3.5 animate-spin text-sky-blue" />
                <span>
                  Workflow is running — {completedCount} of {phases.length} phases completed. Updating live.
                </span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 className="text-xl font-medium tracking-tight text-heading-charcoal dark:text-foreground">
                  {selectedPhaseData.name}
                </h2>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {datesToDurationString(
                    selectedPhaseData.startedAt,
                    selectedPhaseData.completedAt
                  )
                    ? `Completed in ${datesToDurationString(
                        selectedPhaseData.startedAt,
                        selectedPhaseData.completedAt
                      )}`
                    : isRunning
                      ? "Waiting for completion..."
                      : "Phase details"}
                </p>
              </div>
              <PhaseStatusBadge status={selectedPhaseData.status} />
            </div>

            <ParameterViewer
              key={`outputs-${selectedPhase}`}
              title="Outputs"
              subtitle="Extracted data and outputs produced by this phase"
              params={parseParams(phaseDetails.data?.outputs)}
            />
            <ParameterViewer
              key={`inputs-${selectedPhase}`}
              title="Inputs"
              subtitle="Inputs received by this phase (large values collapsed by default)"
              params={parseParams(phaseDetails.data?.inputs)}
              preferCollapsed
            />
            <LogViewer logs={phaseDetails.data?.logs ?? []} />
          </div>
        )}
      </div>
    </div>
  );
}
