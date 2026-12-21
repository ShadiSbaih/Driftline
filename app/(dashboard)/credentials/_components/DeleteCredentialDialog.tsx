"use client";

import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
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
} from "@/components/ui/alert-dialog";
import { deleteCredential } from "@/actions/credentials/deleteCredential";

export default function DeleteCredentialDialog({
  open,
  setOpen,
  credentialName,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  credentialName: string;
}) {
  const toastId = `delete-credential-${credentialName}`;

  const deleteMutation = useMutation({
    mutationFn: (name: string) => deleteCredential(name),
    onSuccess: () => {
      toast.success("Credential deleted successfully", { id: toastId });
      setOpen(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete credential",
        { id: toastId }
      );
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (deleteMutation.isPending) return;
        setOpen(nextOpen);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            If you delete this credential you will not be able to recover it.
            Any workflow referencing it will fail at runtime until updated.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <p className="py-1 text-sm text-muted-foreground">
          Credential:{" "}
          <b className="break-all text-foreground">{credentialName}</b>
        </p>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={deleteMutation.isPending}
            className="gap-2 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={(e) => {
              e.preventDefault();
              toast.loading("Deleting credential", { id: toastId });
              deleteMutation.mutate(credentialName);
            }}
          >
            {deleteMutation.isPending && <Loader2 className="size-4 animate-spin" />}
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
