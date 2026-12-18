import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BreadcrumbHeader } from "@/components/BreadcrumbHeader";
import { DesktopSidebar } from "@/components/DesktopSidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <DesktopSidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-separate bg-background">
          <BreadcrumbHeader />
        </header>
        <main className="flex flex-1 flex-col p-4">
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center">
                <Loader2 className="size-8 animate-spin" />
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
