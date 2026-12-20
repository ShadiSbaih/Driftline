# ADR-005 — SSRF Guard & API Auth Boundaries

- **Status:** Accepted (hardening completed 2026-12-21)
- **Date:** 2026-12-21

## Context

Driftline accepts arbitrary URLs from users for browser navigation and webhooks, stores third-party API credentials, and exposes HTTP endpoints (`/api/workflows/cron`, `/api/workflows/execute`) plus local JWT auth cookies.

## Decision

1. Enforce `assertPublicUrl(url)` (`lib/workflow/urlGuard.ts`) blocking loopback, RFC1918, link-local (`169.254.0.0/16`), `::1`, `fe80:`, and non-`http(s)` protocols unless `ALLOW_PRIVATE_URLS=true` (dev/tests only) across `launchBrowserExecutor.ts`, `navigateToUrlExecutor.ts`, and `deliverViaWebhookExecutor.ts`.
2. Store credentials encrypted with `aes-256-cbc` (`ENCRYPTION_KEY` 32-byte hex, server-only) and omit `value` in both `getCredentials.ts` and `createCredential.ts`.
3. Protect both `/api/workflows/execute` and `/api/workflows/cron` with `Bearer API_SECRET` compared via `crypto.timingSafeEqual`.
4. Set `secure: process.env.NODE_ENV === "production"` on `driftlinetoken` in `/api/auth/register` and `/api/auth/login`.

## Reasoning (WHY)

Even in a personal tool, SSRF against cloud metadata or localhost services, credential leaks, unauthenticated cron triggers, and timing attacks carry severe cost-of-error risk.

## Consequences

- External cron schedulers calling `/api/workflows/cron` must send `Authorization: Bearer <API_SECRET>`.
- Local fixture webhooks on `127.0.0.1` require `ALLOW_PRIVATE_URLS=true` (dev/test only).
