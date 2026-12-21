"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { MobileSidebar } from "@/components/MobileSidebar";
import { ThemeModeToggle } from "@/components/ThemeModeToggle";

export function BreadcrumbHeader() {
  const pathname = usePathname();
  const paths = pathname === "/" ? [""] : pathname.split("/");

  return (
    <div className="flex h-[60px] items-center justify-between gap-2 px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <MobileSidebar />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap text-sm text-muted-foreground">
            {paths.map((path, index) => {
              const isLast = index === paths.length - 1;
              const href = index === 0 ? "/" : paths.slice(0, index + 1).join("/");
              const label = path === "" ? "Home" : path;
              return (
                <Fragment key={`${href}-${index}`}>
                  <BreadcrumbItem className="min-w-0">
                    {isLast ? (
                      <BreadcrumbPage className="truncate capitalize text-heading-charcoal dark:text-foreground">
                        {label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link
                          href={href}
                          className="truncate capitalize text-muted-foreground hover:text-ember-orange dark:hover:text-foreground"
                        >
                          {label}
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!isLast && <BreadcrumbSeparator />}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ThemeModeToggle />
      </div>
    </div>
  );
}

export default BreadcrumbHeader;
