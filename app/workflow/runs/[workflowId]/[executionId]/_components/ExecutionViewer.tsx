"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWorkflowExecutionWithPhases } from "@/actions/workflows/getWorkflowExecutionWithPhases";
import { getWorkflowPhaseDetails } from "@/actions/workflows/getWorkflowPhaseDetails";
import type { ExecutionPhase } from "@/types/log";
import ExecutionLabel from "./ExecutionLabel";
import PhaseStatusBadge from "./PhaseStatusBadge";
import ParameterViewer from "./ParameterViewer";
import LogViewer from "./LogViewer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type ExecutionWithPhases = Awaited<
  ReturnType<typeof getWorkflowExecutionWithPhases>
>;

function parseParams(json: string | null | undefined): Record<string, string> {
  if (!json) return {};
  try {
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object") return parsed as Record<string, string>;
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
    // In this react-query version the refetchInterval callback receives the
    // Query object, not the data — read the status from query.state.data.
    refetchInterval: (query) =>
      query.state.data?.status === "RUNNING" ? 1000 : false,
  });

  const isRunning = query.data?.status === "RUNNING";
  const execution = query.data ?? initialData;
  // Explicitly typed: the action's Prisma return type is not visible to tsc
  // here (Prisma client types are not generated in this checkout), so the
  // phases would otherwise fall back to `any`.
  const phases = (execution.phases ?? []) as unknown as ExecutionPhase[];

  // Auto-select the running phase (latest started); after the run finishes,
  // select the most recently completed phase. Only takes over while the
  // execution is running or while nothing is selected yet.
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
    // Phase details fetched at phase start show no logs/duration;
    // reload them while the execution is running (fix noted in notes-13).
    refetchInterval: isRunning ? 1000 : false,
  });

  const selectedPhaseData = phases.find((phase) => phase.id === selectedPhase);

  return (
    <div className="flex w-full h-full overflow-hidden">
      <aside className="w-[440px] min-w-[440px] max-w-[440px] border-r-2 border-separate flex flex-col overflow-hidden">
        <div className="py-4 px-2">
          <ExecutionLabel execution={execution} />
        </div>
        <Separator />
        <div className="flex justify-between items-center py-2 px-4">
          <p className="font-bold">Phases</p>
        </div>
        <Separator />
        <div className="overflow-auto flex flex-col gap-2 p-2">
          {phases.map((phase, index) => (
            <Button
              key={phase.id}
              variant={selectedPhase === phase.id ? "secondary" : "ghost"}
              className="w-full justify-between"
              onClick={() => {
                if (isRunning) return;
                setSelectedPhase(phase.id);
              }}
            >
              <div className="flex gap-2 items-center">
                <Badge variant="outline">{index + 1}</Badge>
                <p>{phase.name}</p>
              </div>
              <PhaseStatusBadge status={phase.status} />
            </Button>
          ))}
        </div>
      </aside>

      <div className="flex w-full h-full overflow-auto">
        {isRunning && (
          <div className="flex items-center justify-center w-full">
            <p className="font-bold">Workflow is running...</p>
          </div>
        )}
        {!isRunning && !selectedPhase && (
          <div className="flex items-center justify-center w-full">
            <p className="font-bold">No phase selected</p>
          </div>
        )}
        {!isRunning && selectedPhase && selectedPhaseData && (
          <div className="flex flex-col gap-2 w-full p-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  {selectedPhaseData.name}
                  <PhaseStatusBadge status={selectedPhaseData.status} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ParameterViewer
                  title="Inputs"
                  subtitle="Inputs for this phase"
                  params={parseParams(phaseDetails.data?.inputs)}
                />
                <ParameterViewer
                  title="Outputs"
                  subtitle="Outputs for this phase"
                  params={parseParams(phaseDetails.data?.outputs)}
                />
                <LogViewer logs={phaseDetails.data?.logs ?? []} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
