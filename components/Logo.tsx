import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ fontSize = "text-xl", iconSize = 32 }: { fontSize?: string; iconSize?: number }) {
  const sizePx = Math.max(iconSize, 28);
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 text-2xl font-extrabold tracking-tight", fontSize)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/driftline-icon.png"
        alt="Driftline logo"
        width={sizePx}
        height={sizePx}
        className="rounded-lg border border-emerald-500/25 shadow-sm"
      />
      <span>
        <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Drift</span>
        <span className="text-stone-800 dark:text-stone-100">line</span>
      </span>
    </Link>
  );
}

export default Logo;
