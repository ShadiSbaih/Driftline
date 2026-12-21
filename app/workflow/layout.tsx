import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import ThemeModeToggle from "@/components/ThemeModeToggle";

export default function WorkflowLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden">
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">{children}</div>
      <footer className="flex shrink-0 items-center justify-between border-t border-border bg-background px-4 py-1.5">
        <Logo iconSize={16} fontSize="text-base" />
        <ThemeModeToggle />
      </footer>
    </div>
  );
}
