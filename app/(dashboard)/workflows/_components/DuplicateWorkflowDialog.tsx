"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import CustomDialogHeader from "@/components/CustomDialogHeader";
import { duplicateWorkflow } from "@/actions/workflows/duplicateWorkflow";
import {
  duplicateWorkflowSchema,
  type duplicateWorkflowSchemaType,
} from "@/schema/workflows";

export default function DuplicateWorkflowDialog({
  open,
  setOpen,
  workflowId,
  workflowName,
  workflowDescription,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  workflowId: string;
  workflowName: string;
  workflowDescription: string | null;
}) {
  const defaultCopyName = `${workflowName.slice(0, 43)} (copy)`;
  const toastId = `duplicate-workflow-${workflowId}`;

  const form = useForm<duplicateWorkflowSchemaType>({
    resolver: zodResolver(duplicateWorkflowSchema),
    defaultValues: {
      workflowId,
      name: defaultCopyName,
      description: workflowDescription ?? "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (values: duplicateWorkflowSchemaType) => duplicateWorkflow(values),
    onSuccess: () => {
      toast.success("Workflow duplicated", { id: toastId });
      setOpen(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to duplicate workflow",
        { id: toastId }
      );
    },
  });

  const onSubmit = (values: duplicateWorkflowSchemaType) => {
    toast.loading("Duplicating workflow", { id: toastId });
    mutate(values);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        form.reset({
          workflowId,
          name: `${workflowName.slice(0, 43)} (copy)`,
          description: workflowDescription ?? "",
        });
        setOpen(nextOpen);
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0">
        <CustomDialogHeader icon={Copy} title="Duplicate workflow" />
        <div className="p-6">
          <Form {...form}>
            <form
              className="w-full space-y-6"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Name
                      <span className="text-xs text-primary">(required)</span>
                    </FormLabel>
                    <FormControl>
                      <Input {...field} maxLength={50} disabled={isPending} />
                    </FormControl>
                    <FormDescription>
                      Choose a descriptive and unique name (max 50 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Description
                      <span className="text-xs text-muted-foreground">
                        (optional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        className="resize-none"
                        maxLength={80}
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Brief summary of what your workflow does (max 80 characters).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full gap-2" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isPending ? "Duplicating..." : "Proceed"}
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
