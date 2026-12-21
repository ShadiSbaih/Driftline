"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, FileText, Play, Shuffle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import TooltipWrapper from "@/components/TooltipWrapper";
import { cn } from "@/lib/utils";
import { WorkflowStatus, type Workflow } from "@/types/workflow";
import DeleteWorkflowDialog from "./DeleteWorkflowDialog";
import DuplicateWorkflowDialog from "./DuplicateWorkflowDialog";
import LastRunDetails from "./LastRunDetails";
import RunButton from "./RunButton";
import SchedulerDialog from "./SchedulerDialog";
import WorkflowActions from "./WorkflowActions";

// NOTE (HIGH UNCERTAINTY, per SYNTHESIS.md §6 / notes-01 §7.6):
// the `statusColors` map is heavily garbled in the transcript — the
// colour values below are the analysts' best reconstruction (DRAFT
// yellow, PUBLISHED primary/green), not verified video code. Do not
// treat these exact classes as canonical.
const statusColors: Record<WorkflowStatus, string> = {
  [WorkflowStatus.DRAFT]: "bg-honey text-ink-black",
  [WorkflowStatus.PUBLISHED]: "bg-mint text-ink-black",
};

export default function WorkflowCard({ workflow }: { workflow: Workflow }) {
  const isDraft = workflow.status === WorkflowStatus.DRAFT;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDuplicateOpen, setIsDuplicateOpen] = useState(false);
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);

  return (
    <Card className="group/card overflow-hidden">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
              statusColors[workflow.status as WorkflowStatus]
            )}
          >
            {isDraft ? (
              <FileText className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="flex min-w-0 items-center gap-2 text-[17px] font-medium tracking-[-0.013em] text-heading-charcoal dark:text-foreground">
              <Link
                href={`/workflow/editor/${workflow.id}`}
                className="truncate underline-offset-4 hover:text-ember-orange hover:underline"
              >
                {workflow.name}
              </Link>
              {isDraft && (
                <span className="shrink-0 rounded-full bg-honey px-2.5 py-0.5 text-[11px] font-medium text-ink-black">
                  DRAFT
                </span>
              )}
            </h3>
            {workflow.description && (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                {workflow.description}
              </p>
            )}
            <SchedulerDialog
              workflowId={workflow.id}
              cron={workflow.cron}
              status={workflow.status}
              open={isSchedulerOpen}
              onOpenChange={setIsSchedulerOpen}
            />
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!isDraft && (
            <RunButton
              workflowId={workflow.id}
              flowDefinition={workflow.definition}
            />
          )}
          <TooltipWrapper content="Duplicate workflow">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Duplicate workflow"
              className="opacity-100 transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover/card:opacity-100 sm:group-focus-within/card:opacity-100"
              onClick={() => setIsDuplicateOpen(true)}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </TooltipWrapper>
          <Link
            href={`/workflow/editor/${workflow.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "flex items-center gap-2"
            )}
          >
            <Shuffle size={16} />
            Edit
          </Link>
          <WorkflowActions
            isDraft={isDraft}
            onDelete={() => setIsDeleteOpen(true)}
            onDuplicate={() => setIsDuplicateOpen(true)}
            onSchedule={() => setIsSchedulerOpen(true)}
          />
        </div>
      </CardContent>
      <LastRunDetails workflow={workflow} />
      <DeleteWorkflowDialog
        open={isDeleteOpen}
        setOpen={setIsDeleteOpen}
        workflowName={workflow.name}
        workflowId={workflow.id}
      />
      <DuplicateWorkflowDialog
        open={isDuplicateOpen}
        setOpen={setIsDuplicateOpen}
        workflowId={workflow.id}
        workflowName={workflow.name}
        workflowDescription={workflow.description}
      />
    </Card>
  );
}
