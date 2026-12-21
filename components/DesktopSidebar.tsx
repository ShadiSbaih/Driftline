"use client";

import { Home, Layers, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export const routes: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/workflows", label: "Workflows", icon: Layers },
  { href: "/credentials", label: "Credentials", icon: ShieldCheck },
];

export function getActiveRoute(pathname: string) {
  // Home ("/") is excluded from the find (href.length > 1) and is the
  // fallback, mirroring the tutorial's href.length > 0 check where the
  // home href was "".
  return routes.find((route) => route.href.length > 1 && pathname.includes(route.href)) || routes[0];
}

export function SidebarLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const activeRoute = getActiveRoute(pathname);

  return (
    <>
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          onClick={onNavigate}
          className={buttonVariants({
            variant: activeRoute.href === route.href ? "sidebarActiveItem" : "sidebarItem",
          })}
        >
          <route.icon size={20} />
          {route.label}
        </Link>
      ))}
    </>
  );
}

export function DesktopSidebar() {
  return (
    <div className="hidden h-screen w-[264px] max-w-[264px] flex-col overflow-hidden border-r border-border bg-stone-surface/60 text-body-brown dark:bg-card/50 dark:text-muted-foreground md:flex">
      <div className="flex items-center justify-start gap-2 border-b border-border px-5 py-4">
        <Logo />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <SidebarLinks />
      </div>
    </div>
  );
}

export default DesktopSidebar;
