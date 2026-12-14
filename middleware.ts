import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextMiddleware, type NextRequest } from "next/server";

const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/workflows/cron",
  "/api/workflows/execute",
]);

let cachedClerkMiddleware: NextMiddleware | null = null;

function getClerkMiddleware(): NextMiddleware {
  if (!cachedClerkMiddleware) {
    cachedClerkMiddleware = clerkMiddleware(async (auth, request) => {
      if (!isPublicRoute(request)) {
        await auth().protect();
      }
    });
  }
  return cachedClerkMiddleware;
}

export default function middleware(request: NextRequest, event: NextFetchEvent) {
  // No Clerk keys (local-auth mode): let every request through.
  if (!isClerkConfigured) {
    return NextResponse.next();
  }
  return getClerkMiddleware()(request, event);
}

export const config = {
  // Must be a static literal: Next.js cannot parse a conditional here
  // (it warns and falls back to the default matcher). The Clerk-vs-local
  // decision lives in the middleware function above, not in the matcher.
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
