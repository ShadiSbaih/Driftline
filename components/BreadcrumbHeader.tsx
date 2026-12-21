"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { MobileSidebar } from "@/components/MobileSidebar";
import { ThemeModeToggle } from "@/components/ThemeModeToggle";

export function BreadcrumbHeader() {
  const pathname = usePathname();
  const paths = pathname === "/" ? [""] : pathname.split("/");

  return (
    <div className="flex h-[60px] items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <MobileSidebar />
        <Breadcrumb>
          <BreadcrumbList className="text-sm text-muted-gray">
            {paths.map((path, index) => (
              <Fragment key={index}>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    className="capitalize text-heading-charcoal hover:text-ember-orange dark:text-foreground"
                    href={`/${paths.slice(0, index + 1).join("/")}`}
                  >
                    {path === "" ? "Home" : path}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {index < paths.length - 1 && <BreadcrumbSeparator />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex items-center gap-1">
        <ThemeModeToggle />
      </div>
    </div>
  );
}

export default BreadcrumbHeader;
