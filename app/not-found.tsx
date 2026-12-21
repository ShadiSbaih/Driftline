import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyStateArt } from "@/components/StorybookAccents";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="flex flex-col items-center text-center">
        <EmptyStateArt variant="workflows" className="mb-4" />
        <h1 className="mb-2 text-5xl font-medium leading-[1.09] tracking-[-0.031em] text-ink-black dark:text-foreground sm:text-[68px]">
          404
        </h1>
        <h2 className="mb-3 text-[23px] font-medium tracking-[-0.019em]">Page not found</h2>
        <p className="mb-8 max-w-md text-[16px] text-body-brown dark:text-muted-foreground">
          Don&apos;t worry, even the best data sometimes gets lost in the internet.
        </p>
        <Link href="/" className={buttonVariants({ variant: "default" })}>
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
      <footer className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Check the URL or return to your dashboard to keep building workflows.
        </p>
      </footer>
    </div>
  );
}
