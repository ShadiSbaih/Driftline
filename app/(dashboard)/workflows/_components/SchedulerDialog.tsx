"use client";

import { useEffect, useMemo, useState } from "react";
import parser from "cron-parser";
import cronstrue from "cronstrue";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Calendar, Clock, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import CustomDialogHeader from "@/components/CustomDialogHeader";
import { cn } from "@/lib/utils";
import { WorkflowStatus, type WorkflowStatusType } from "@/types/workflow";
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
  // Plain string: Prisma/SQLite stores Workflow.status as a String column.
  status: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;

  // Key-forced re-render after a save/remove, so the dialog re-reads
  // the saved cron from props instead of showing stale local state.
  const [dialogKey, setDialogKey] = useState(0);

  const [cronInput, setCronInput] = useState(cron ?? "");
  const [validCron, setValidCron] = useState(false);
  const [readableCron, setReadableCron] = useState("");

  useEffect(() => {
    try {
      parser.parseExpression(cronInput);
      setValidCron(true);
      setReadableCron(cronstrue.toString(cronInput));
    } catch {
      setValidCron(false);
      setReadableCron("");
    }
  }, [cronInput]);

  const updateMutation = useMutation({
    mutationFn: (vars: { id: string; cron: string }) => updateWorkflowCron(vars),
    onSuccess: () => {
      toast.success("Schedule updated successfully", { id: "cron" });
      setDialogKey((k) => k + 1);
      setOpen(false);
    },
    onError: () => {
      toast.error("Something went wrong", { id: "cron" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeWorkflowSchedule(id),
    onSuccess: () => {
      toast.success("Schedule removed successfully", { id: "cron" });
      setCronInput("");
      setDialogKey((k) => k + 1);
      setOpen(false);
    },
    onError: () => {
      toast.error("Something went wrong", { id: "cron" });
    },
  });

  // Human-readable form of the saved cron for the trigger button.
  // Guarded: a stored cron should always be valid, but a bad value
  // must never crash the card.
  const savedCronReadable = useMemo(() => {
    if (!cron) return "";
    try {
      return cronstrue.toString(cron);
    } catch {
      return cron;
    }
  }, [cron]);

  // Draft workflows cannot be scheduled — render nothing at all.
  if (status === WorkflowStatus.DRAFT) {
    return null;
  }

  return (
    <Dialog key={dialogKey} open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="flex items-center gap-2">
          <Button
            variant={cron ? "default" : "destructive"}
            size="sm"
            className="text-sm h-auto py-1 px-2"
          >
            <div className="flex items-center gap-1">
              {cron ? (
                <>
                  <Clock className="h-3 w-3 mr-1" />
                  {savedCronReadable}
                </>
              ) : (
                <>
                  <TriangleAlert className="h-3 w-3 mr-1" />
                  Set schedule
                </>
              )}
            </div>
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="gap-0 overflow-hidden p-0">
        <CustomDialogHeader
          icon={Calendar}
          title="Schedule workflow execution"
        />
        <div className="p-6 space-y-4">
          <p className="text-muted-foreground text-sm">
            Specify a cron expression to schedule periodic workflow
            execution. All times are in UTC.
          </p>
          <Input
            value={cronInput}
            onChange={(e) => setCronInput(e.target.value)}
            placeholder="e.g. * * * * *"
          />
          <div
            className={cn(
              "bg-accent rounded-md p-4 border text-sm",
              validCron
                ? "border-primary text-primary"
                : "border-destructive text-destructive"
            )}
          >
            {validCron ? readableCron : "Not a valid cron expression"}
          </div>
          {cron && (
            <Button
              variant="outline"
              className="w-full"
              disabled={removeMutation.isPending}
              onClick={() => {
                toast.loading("Removing schedule", { id: "cron" });
                removeMutation.mutate(workflowId);
              }}
            >
              Remove current schedule
            </Button>
          )}
        </div>
        <DialogFooter className="px-6 gap-2">
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              className="w-full"
              disabled={!validCron || updateMutation.isPending}
              onClick={() => {
                toast.loading("Saving", { id: "cron" });
                updateMutation.mutate({ id: workflowId, cron: cronInput });
              }}
            >
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
