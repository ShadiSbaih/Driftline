import "server-only";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Auth abstraction (synthesis §10.2 keyless fallback).
// - Clerk path: used when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set.
//   `auth()` from @clerk/nextjs/server is dynamically imported so the
//   app boots without Clerk installed/configured.
// - Local path: bcrypt + JWT (httpOnly cookie `driftlinetoken`),
//   register/login routes under /api/auth/*. The local user id is a
//   cuid string, compatible with the Clerk-id strings the tutorial
//   stores as `userId` everywhere.

export const LOCAL_TOKEN_COOKIE = "driftlinetoken";

export function isClerkConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return secret;
}

export function signLocalToken(userId: string): string {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "30d" });
}

export function verifyLocalToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, getJwtSecret()) as { userId?: string };
    return payload.userId ?? null;
  } catch {
    return null;
  }
}

/** Current user id from Clerk (when configured) or the local JWT cookie. */
export async function getCurrentUserId(): Promise<string | null> {
  if (isClerkConfigured()) {
    try {
      const { auth } = await import("@clerk/nextjs/server");
      const { userId } = auth();
      if (userId) return userId;
    } catch {
      // Clerk package missing/misconfigured — fall through to local auth.
    }
  }
  const token = cookies().get(LOCAL_TOKEN_COOKIE)?.value;
  if (!token) return null;
  return verifyLocalToken(token);
}

export async function requireAuth(): Promise<string> {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("Unauthenticated");
  return userId;
}
