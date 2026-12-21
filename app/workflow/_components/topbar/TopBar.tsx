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
    <header className="sticky top-0 z-10 flex h-[60px] shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Back to workflows"
        title="Back to workflows"
        className="shrink-0"
        onClick={() => router.push("/workflows")}
      >
        <ChevronLeft size={20} />
      </Button>
      <div className="min-w-0 shrink">
        <p className="truncate text-[14px] font-medium leading-tight tracking-[-0.013em] text-heading-charcoal dark:text-foreground sm:text-[15px]">
          {title ?? "Workflow editor"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {subtitle ?? workflow.name}
        </p>
      </div>
      <NavigationTabs workflowId={workflow.id} />
      {!hideButtons && (
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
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
