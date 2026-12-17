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
  [WorkflowStatus.DRAFT]: "bg-yellow-400 text-yellow-600",
  [WorkflowStatus.PUBLISHED]: "bg-primary text-primary-foreground",
};

export default function WorkflowCard({ workflow }: { workflow: Workflow }) {
  const isDraft = workflow.status === WorkflowStatus.DRAFT;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDuplicateOpen, setIsDuplicateOpen] = useState(false);
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);

  return (
    <Card className="border border-separate shadow-sm rounded-lg overflow-hidden hover:shadow-md dark:shadow-primary/30 group/card">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center justify-between space-x-3">
          <div
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              statusColors[workflow.status as WorkflowStatus]
            )}
          >
            {isDraft ? (
              <FileText className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 text-white" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-muted-foreground flex items-center">
              <TooltipWrapper
                content={workflow.description ?? workflow.name}
                side="top"
              >
                <Link
                  href={`/workflow/editor/${workflow.id}`}
                  className="flex items-center hover:underline"
                >
                  {workflow.name}
                </Link>
              </TooltipWrapper>
              {isDraft && (
                <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                  DRAFT
                </span>
              )}
            </h3>
            <SchedulerDialog
              workflowId={workflow.id}
              cron={workflow.cron}
              status={workflow.status}
              open={isSchedulerOpen}
              onOpenChange={setIsSchedulerOpen}
            />
          </div>
        </div>
        <div className="flex items-center space-x-2">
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
              className="opacity-0 group-hover/card:opacity-100 transition-opacity"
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
