import { redirect } from "next/navigation";
import { BreadcrumbHeader } from "@/components/BreadcrumbHeader";
import { DesktopSidebar } from "@/components/DesktopSidebar";
import { getCurrentUserId } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DesktopSidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-sm">
          <BreadcrumbHeader />
        </header>
        <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
