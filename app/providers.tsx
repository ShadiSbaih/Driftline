"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NextTopLoader from "nextjs-toploader";
import { useState } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <NextTopLoader
          color="#121212"
          height={2}
          showSpinner={false}
          shadow={false}
        />
        {children}
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
