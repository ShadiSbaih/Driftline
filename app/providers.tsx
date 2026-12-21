"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import NextTopLoader from "nextjs-toploader";
import { useState } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { TooltipProvider } from "@/components/ui/tooltip";

function ThemedChrome() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <>
      <NextTopLoader
        color={isDark ? "#f6f4ef" : "#121212"}
        height={2}
        showSpinner={false}
        shadow={false}
      />
      <Toaster
        theme={isDark ? "dark" : "light"}
        toastOptions={{
          className: "rounded-card border border-border",
        }}
      />
    </>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider delayDuration={150}>
          <ThemedChrome />
          {children}
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
