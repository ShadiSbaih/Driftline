import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ fontSize = "text-xl", iconSize = 32 }: { fontSize?: string; iconSize?: number }) {
  const sizePx = Math.max(iconSize, 28);
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 text-xl font-semibold tracking-[-0.02em]", fontSize)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/driftline-icon.png"
        alt="Driftline logo"
        width={sizePx}
        height={sizePx}
        className="rounded-card border border-stone-border dark:border-border"
      />
      <span className="text-ink-black dark:text-foreground">
        Drift<span className="text-ember-orange">line</span>
      </span>
    </Link>
  );
}

export default Logo;
