"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// Built with plain links (not the shadcn Tabs primitive) so this component
// has no dependency on a ui/tabs primitive.
export default function NavigationTabs({ workflowId }: { workflowId: string }) {
  const pathname = usePathname();
  const activeTab = pathname.includes("/runs/") ? "runs" : "editor";

  const tabs = [
    { value: "editor", label: "Editor", href: `/workflow/editor/${workflowId}` },
    { value: "runs", label: "Runs", href: `/workflow/runs/${workflowId}` },
  ];

  return (
    <div className="ml-1 flex shrink-0 items-center gap-1 rounded-full bg-muted p-1 sm:ml-4">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.value;
        return (
          <Link
            key={tab.value}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full px-3 py-1 text-xs transition-colors sm:px-3.5 sm:text-sm",
              isActive
                ? "bg-card font-medium text-ink-black surface-inset dark:text-foreground"
                : "text-muted-foreground hover:text-heading-charcoal dark:hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
