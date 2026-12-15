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
    <div className="flex items-center gap-1 ml-4">
      {tabs.map((tab) => (
        <Link
          key={tab.value}
          href={tab.href}
          className={cn(
            "px-3 py-1.5 rounded-md text-sm transition-colors",
            activeTab === tab.value
              ? "bg-secondary font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
