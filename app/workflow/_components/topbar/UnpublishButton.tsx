"use client";

import { useMutation } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { unpublishWorkflow } from "@/actions/workflows/unpublishWorkflow";

export default function UnpublishButton({
  workflowId,
}: {
  workflowId: string;
}) {
  const unpublishMutation = useMutation({
    mutationFn: async () => unpublishWorkflow(workflowId),
    onSuccess: () => {
      toast.success("Workflow unpublished");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={unpublishMutation.isPending}
      onClick={() => unpublishMutation.mutate()}
      className="text-ember-orange"
    >
      <Download size={16} className="text-ember-orange" />
      Unpublish
    </Button>
  );
}
