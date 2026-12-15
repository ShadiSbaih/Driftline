"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workflow } from "@/types/workflow";
import SaveButton from "./SaveButton";
import ExecuteButton from "./ExecuteButton";
import PublishButton from "./PublishButton";
import UnpublishButton from "./UnpublishButton";
import NavigationTabs from "../NavigationTabs";

export default function TopBar({
  workflow,
  title,
  subtitle,
  hideButtons,
}: {
  workflow: Workflow;
  title?: string;
  subtitle?: string;
  hideButtons?: boolean;
}) {
  const router = useRouter();
  const isPublished = workflow.status === "PUBLISHED";

  return (
    <header className="flex items-center gap-2 px-2 h-[60px] sticky top-0 z-10 border-b bg-background">
      <Button variant="ghost" size="icon" onClick={() => router.back()}>
        <ChevronLeft size={20} />
      </Button>
      <div>
        <p className="font-bold">{title ?? "Workflow editor"}</p>
        <p className="text-xs text-muted-foreground">
          {subtitle ?? workflow.name}
        </p>
      </div>
      <NavigationTabs workflowId={workflow.id} />
      {!hideButtons && (
        <div className="flex gap-2 ml-auto items-center">
          {!isPublished && (
            <>
              <SaveButton workflowId={workflow.id} />
              <PublishButton workflowId={workflow.id} />
            </>
          )}
          {isPublished && <UnpublishButton workflowId={workflow.id} />}
          <ExecuteButton workflowId={workflow.id} />
        </div>
      )}
    </header>
  );
}
