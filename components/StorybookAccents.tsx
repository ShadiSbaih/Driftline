import { cn } from "@/lib/utils";

/**
 * Simple flat storybook-inspired SVG clusters & empty-state marks
 * strictly using the DESIGN.md palette (#64c6ff, #ffcd6c, #00c978,
 * #ff3e00, #ff58ae, #9f4fff, #e5d5c3) with thin #343433 strokes.
 */

export function AuthClusterLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {/* Sky blue rounded square mascot */}
      <rect
        x="24"
        y="46"
        width="84"
        height="84"
        rx="28"
        fill="#64c6ff"
        stroke="#343433"
        strokeWidth="1.5"
      />
      <circle cx="54" cy="84" r="4" fill="#343433" />
      <circle cx="78" cy="84" r="4" fill="#343433" />
      <path
        d="M55 98C61 105 71 105 77 98"
        stroke="#343433"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Sun yellow star/spark */}
      <path
        d="M132 22L137 36L151 41L137 46L132 60L127 46L113 41L127 36L132 22Z"
        fill="#ffcd6c"
        stroke="#343433"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Coral pink pill confetti */}
      <rect
        x="104"
        y="126"
        width="54"
        height="30"
        rx="15"
        transform="rotate(-14 104 126)"
        fill="#ff58ae"
        stroke="#343433"
        strokeWidth="1.5"
      />

      {/* Grass green smiling coin */}
      <circle
        cx="58"
        cy="170"
        r="24"
        fill="#00c978"
        stroke="#343433"
        strokeWidth="1.5"
      />
      <circle cx="50" cy="167" r="2.5" fill="#343433" />
      <circle cx="66" cy="167" r="2.5" fill="#343433" />

      {/* Small sand confetti dot */}
      <circle
        cx="148"
        cy="88"
        r="9"
        fill="#e5d5c3"
        stroke="#343433"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function AuthClusterRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {/* Sun yellow rounded triangle character */}
      <path
        d="M108 38C114 26 130 26 136 38L162 92C167 103 159 116 147 116H97C85 116 77 103 82 92L108 38Z"
        fill="#ffcd6c"
        stroke="#343433"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="112" cy="82" r="3.5" fill="#343433" />
      <circle cx="132" cy="82" r="3.5" fill="#343433" />
      <path
        d="M115 95C119 99 125 99 129 95"
        stroke="#343433"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Ember orange arch/leaf */}
      <path
        d="M26 74C26 54 42 38 62 38C62 58 46 74 26 74Z"
        fill="#ff3e00"
        stroke="#343433"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Plum violet node pebble */}
      <rect
        x="42"
        y="124"
        width="68"
        height="48"
        rx="24"
        fill="#9f4fff"
        stroke="#343433"
        strokeWidth="1.5"
      />
      <circle cx="67" cy="147" r="3" fill="#343433" />
      <circle cx="85" cy="147" r="3" fill="#343433" />

      {/* Sky blue diamond confetti */}
      <path
        d="M134 150L150 166L134 182L118 166L134 150Z"
        fill="#64c6ff"
        stroke="#343433"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EmptyStateArt({
  variant,
  className,
}: {
  variant: "workflows" | "credentials" | "chart";
  className?: string;
}) {
  if (variant === "credentials") {
    return (
      <svg
        viewBox="0 0 120 96"
        fill="none"
        aria-hidden="true"
        className={cn("h-24 w-[120px]", className)}
      >
        <circle cx="22" cy="24" r="7" fill="#ffcd6c" stroke="#343433" strokeWidth="1.5" />
        <path
          d="M92 22L95 30L103 33L95 36L92 44L89 36L81 33L89 30L92 22Z"
          fill="#ff58ae"
          stroke="#343433"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect
          x="36"
          y="36"
          width="48"
          height="42"
          rx="14"
          fill="#9f4fff"
          stroke="#343433"
          strokeWidth="1.5"
        />
        <path
          d="M46 36V28C46 20.268 52.268 14 60 14C67.732 14 74 20.268 74 28V36"
          className="stroke-heading-charcoal dark:stroke-stone-border"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="60" cy="54" r="5" className="fill-background" stroke="#343433" strokeWidth="1.5" />
        <path d="M60 59V67" stroke="#343433" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="96" cy="70" r="9" fill="#00c978" stroke="#343433" strokeWidth="1.5" />
      </svg>
    );
  }

  if (variant === "chart") {
    return (
      <svg
        viewBox="0 0 120 84"
        fill="none"
        aria-hidden="true"
        className={cn("h-20 w-28", className)}
      >
        <rect
          x="16"
          y="42"
          width="20"
          height="28"
          rx="8"
          fill="#64c6ff"
          stroke="#343433"
          strokeWidth="1.5"
        />
        <rect
          x="48"
          y="22"
          width="20"
          height="48"
          rx="8"
          fill="#00c978"
          stroke="#343433"
          strokeWidth="1.5"
        />
        <rect
          x="80"
          y="34"
          width="20"
          height="36"
          rx="8"
          fill="#ffcd6c"
          stroke="#343433"
          strokeWidth="1.5"
        />
        <circle cx="90" cy="18" r="6" fill="#ff3e00" stroke="#343433" strokeWidth="1.5" />
        <path
          d="M10 74H110"
          stroke="#e5d5c3"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // workflows
  return (
    <svg
      viewBox="0 0 128 96"
      fill="none"
      aria-hidden="true"
      className={cn("h-24 w-32", className)}
    >
      <path
        d="M38 48H62M68 48L90 32M68 48L90 64"
        className="stroke-heading-charcoal dark:stroke-stone-border"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="14"
        y="32"
        width="32"
        height="32"
        rx="12"
        fill="#64c6ff"
        stroke="#343433"
        strokeWidth="1.5"
      />
      <circle cx="26" cy="46" r="2.2" fill="#343433" />
      <circle cx="34" cy="46" r="2.2" fill="#343433" />
      <circle cx="64" cy="48" r="14" fill="#ffcd6c" stroke="#343433" strokeWidth="1.5" />
      <circle cx="96" cy="28" r="13" fill="#00c978" stroke="#343433" strokeWidth="1.5" />
      <circle cx="96" cy="68" r="13" fill="#ff58ae" stroke="#343433" strokeWidth="1.5" />
      <circle cx="22" cy="18" r="5" fill="#e5d5c3" stroke="#343433" strokeWidth="1.5" />
      <path
        d="M114 48L116 53L121 55L116 57L114 62L112 57L107 55L112 53L114 48Z"
        fill="#ff3e00"
        stroke="#343433"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
