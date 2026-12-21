import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import ThemeModeToggle from "@/components/ThemeModeToggle";

export default function WorkflowLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-full">
      <div className="flex flex-col h-full w-full overflow-hidden">{children}</div>
      <footer className="flex items-center justify-between border-t px-4 py-2">
        <Logo iconSize={16} fontSize="text-xl" />
        <ThemeModeToggle />
      </footer>
    </div>
  );
}
