"use client";

import { useEffect, useMemo, useState } from "react";
import parser from "cron-parser";
import cronstrue from "cronstrue";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Calendar, Clock, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CustomDialogHeader from "@/components/CustomDialogHeader";
import { cn } from "@/lib/utils";
import { WorkflowStatus } from "@/types/workflow";
import { updateWorkflowCron } from "@/actions/workflows/updateWorkflowCron";
import { removeWorkflowSchedule } from "@/actions/workflows/removeWorkflowSchedule";

export default function SchedulerDialog({
  workflowId,
  cron,
  status,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  workflowId: string;
  cron: string | null;
  status: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;

  const [dialogKey, setDialogKey] = useState(0);
  const [cronInput, setCronInput] = useState(cron ?? "");
  const [validCron, setValidCron] = useState(false);
  const [readableCron, setReadableCron] = useState("");
  const toastId = `cron-${workflowId}`;

  const isEmpty = cronInput.trim() === "";

  useEffect(() => {
    if (isEmpty) {
      setValidCron(false);
      setReadableCron("");
      return;
    }
    try {
      parser.parseExpression(cronInput);
      setValidCron(true);
      setReadableCron(cronstrue.toString(cronInput));
    } catch {
      setValidCron(false);
      setReadableCron("");
    }
  }, [cronInput, isEmpty]);

  const updateMutation = useMutation({
    mutationFn: (vars: { id: string; cron: string }) => updateWorkflowCron(vars),
    onSuccess: () => {
      toast.success("Schedule updated successfully", { id: toastId });
      setDialogKey((k) => k + 1);
      setOpen(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to update schedule",
        { id: toastId }
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeWorkflowSchedule(id),
    onSuccess: () => {
      toast.success("Schedule removed successfully", { id: toastId });
      setCronInput("");
      setDialogKey((k) => k + 1);
      setOpen(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove schedule",
        { id: toastId }
      );
    },
  });

  const isPending = updateMutation.isPending || removeMutation.isPending;

  const savedCronReadable = useMemo(() => {
    if (!cron) return "";
    try {
      return cronstrue.toString(cron);
    } catch {
      return cron;
    }
  }, [cron]);

  if (status === WorkflowStatus.DRAFT) {
    return null;
  }

  return (
    <Dialog
      key={dialogKey}
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        if (!nextOpen) {
          setCronInput(cron ?? "");
        }
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant={cron ? "secondary" : "outline"}
          size="sm"
          className="mt-1 h-auto max-w-[260px] gap-1.5 px-2.5 py-1 text-xs font-medium"
        >
          {cron ? (
            <>
              <Clock className="size-3 shrink-0" />
              <span className="truncate">{savedCronReadable}</span>
            </>
          ) : (
            <>
              <TriangleAlert className="size-3 shrink-0 text-gold" />
              <span>Set schedule</span>
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 overflow-hidden p-0">
        <CustomDialogHeader
          icon={Calendar}
          title="Schedule workflow execution"
        />
        <div className="space-y-4 p-6">
          <p className="text-sm text-muted-foreground">
            Specify a cron expression to schedule periodic workflow execution.
            All times are in UTC.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor={`cron-${workflowId}`} className="text-xs">
              Cron expression
            </Label>
            <Input
              id={`cron-${workflowId}`}
              value={cronInput}
              disabled={isPending}
              onChange={(e) => setCronInput(e.target.value)}
              placeholder="e.g. 0 9 * * *"
            />
          </div>
          <div
            className={cn(
              "rounded-md border p-3.5 text-sm",
              isEmpty
                ? "border-border bg-muted/40 text-muted-foreground"
                : validCron
                  ? "border-grass-green/40 bg-grass-green/10 text-heading-charcoal dark:text-foreground"
                  : "border-alert-red/40 bg-alert-red/10 text-alert-red"
            )}
          >
            {isEmpty
              ? "Enter a cron expression to preview its schedule"
              : validCron
                ? readableCron
                : "Not a valid cron expression"}
          </div>
          {cron && (
            <Button
              variant="outline"
              className="w-full gap-2 text-alert-red hover:text-alert-red"
              disabled={isPending}
              onClick={() => {
                toast.loading("Removing schedule", { id: toastId });
                removeMutation.mutate(workflowId);
              }}
            >
              {removeMutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              {removeMutation.isPending ? "Removing..." : "Remove current schedule"}
            </Button>
          )}
        </div>
        <DialogFooter className="gap-2 border-t border-border px-6 py-4">
          <DialogClose asChild>
            <Button variant="secondary" disabled={isPending}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="gap-2"
            disabled={!validCron || isPending}
            onClick={() => {
              toast.loading("Saving schedule", { id: toastId });
              updateMutation.mutate({ id: workflowId, cron: cronInput });
            }}
          >
            {updateMutation.isPending && (
              <Loader2 className="size-4 animate-spin" />
            )}
            {updateMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
