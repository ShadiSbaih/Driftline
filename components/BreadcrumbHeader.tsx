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
    <div className="flex items-center justify-between px-4 py-2">
      <div className="flex items-center gap-2">
        <MobileSidebar />
        <Breadcrumb>
          <BreadcrumbList>
            {paths.map((path, index) => (
              <Fragment key={index}>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    className="capitalize"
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
