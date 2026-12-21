"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { unpublishWorkflow } from "@/actions/workflows/unpublishWorkflow";

export default function UnpublishButton({
  workflowId,
}: {
  workflowId: string;
}) {
  const [open, setOpen] = useState(false);

  const unpublishMutation = useMutation({
    mutationFn: async () => unpublishWorkflow(workflowId),
    onSuccess: () => {
      toast.success("Workflow unpublished");
      setOpen(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to unpublish workflow"
      );
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (unpublishMutation.isPending) return;
        setOpen(nextOpen);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={unpublishMutation.isPending}
          className="text-ember-orange"
        >
          <Download size={16} className="text-ember-orange" />
          Unpublish
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Unpublish this workflow?</AlertDialogTitle>
          <AlertDialogDescription>
            This returns the workflow to Draft mode and pauses any scheduled
            cron runs until you publish it again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={unpublishMutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={unpublishMutation.isPending}
            className="gap-2 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={(e) => {
              e.preventDefault();
              unpublishMutation.mutate();
            }}
          >
            {unpublishMutation.isPending && (
              <Loader2 className="size-4 animate-spin" />
            )}
            {unpublishMutation.isPending ? "Unpublishing..." : "Unpublish"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
