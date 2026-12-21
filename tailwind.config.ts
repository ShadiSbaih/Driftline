import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
        /* DESIGN.md named palette tokens */
        "cream-canvas": "var(--color-cream-canvas)",
        "stone-surface": "var(--color-stone-surface)",
        "sand-surface": "var(--color-sand-surface)",
        "ink-black": "var(--color-ink-black)",
        "heading-charcoal": "var(--color-heading-charcoal)",
        "body-brown": "var(--color-body-brown)",
        "muted-gray": "var(--color-muted-gray)",
        "stone-border": "var(--color-stone-border)",
        "link-blue": "var(--color-link-blue)",
        "sky-blue": "var(--color-sky-blue)",
        "alt-blue": "var(--color-alt-blue)",
        "grass-green": "var(--color-grass-green)",
        mint: "var(--color-mint)",
        "ember-orange": "var(--color-ember-orange)",
        "sun-yellow": "var(--color-sun-yellow)",
        gold: "var(--color-gold)",
        honey: "var(--color-honey)",
        "coral-pink": "var(--color-coral-pink)",
        "plum-violet": "var(--color-plum-violet)",
        "alert-red": "var(--color-alert-red)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-inter)", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        "inset-stone": "var(--shadow-card-inset)",
        "dark-card": "var(--shadow-dark-card)",
        "subtle-3": "var(--shadow-subtle-3)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        card: "10px",
        badge: "6px",
        btn: "32px",
        pill: "9999px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
