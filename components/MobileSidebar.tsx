"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/Logo";
import { SidebarLinks } from "@/components/DesktopSidebar";

export function MobileSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="block md:hidden">
      <nav aria-label="Mobile navigation" className="flex items-center justify-between">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open navigation menu">
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[300px] space-y-4 overflow-y-auto bg-background sm:w-[340px]" side="left">
            <SheetHeader className="text-left">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div onClick={() => setIsOpen(false)}>
                <Logo />
              </div>
            </SheetHeader>
            <div className="flex flex-col gap-1">
              <SidebarLinks onNavigate={() => setIsOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}

export default MobileSidebar;
