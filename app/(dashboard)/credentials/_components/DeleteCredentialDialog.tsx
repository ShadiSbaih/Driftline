"use client";

import { useMutation } from "@tanstack/react-query";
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
  const deleteMutation = useMutation({
    mutationFn: (name: string) => deleteCredential(name),
    onSuccess: () => {
      toast.success("Credential deleted successfully", {
        id: credentialName,
      });
      setOpen(false);
    },
    onError: () => {
      toast.error("Something went wrong", { id: credentialName });
    },
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            If you delete this credential you will not be able to recover
            it.
            {/* NOTE (presenter's explicit caveat, notes-13): deleting a
                credential does NOT check whether any task in any
                workflow still uses it — workflows referencing it will
                fail at run time with "Credential not found". */}
            <p className="pt-2">
              Credential: <b>{credentialName}</b>
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={deleteMutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={(e) => {
              // Prevent the dialog closing before the mutation settles;
              // the mutation's onSuccess closes it.
              e.preventDefault();
              toast.loading("Deleting credential", { id: credentialName });
              // deleteCredential is keyed by the composite userId + name;
              // the server action resolves userId from the session, so
              // only the name is passed from the client.
              deleteMutation.mutate(credentialName);
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
