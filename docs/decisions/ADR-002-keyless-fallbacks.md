# ADR-002 — Keyless Fallbacks for Auth, Browser, and AI

- **Status:** Accepted
- **Date:** 2026-12-13 (documented 2026-12-21)

## Context
The upstream tutorial relies on three external paid/accounted services: Clerk (auth), BrightData (remote scraping browser), and OpenAI (AI extraction). New developers or personal users often want to run Driftline immediately without provisioning third-party accounts.

## Decision
Gate each external integration behind environment checks with safe local fallbacks:
1. **Auth:** Clerk when `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set; otherwise local bcrypt + JWT cookie (`LocalUser` model in `prisma/schema.prisma`).
2. **Browser:** BrightData Scraping Browser when `BRIGHTDATA_WS_URL` (or `BRIGHTDATA_PROXY_*`) is set; otherwise local headless Puppeteer Chromium.
3. **AI Extraction:** Stored credential or `OPENAI_API_KEY` runs `gpt-4o-mini`; otherwise returns `mockExtractedData` JSON.

## Reasoning (WHY)
Lowering setup friction lets the app boot, pass `npm run test:integration`, and demonstrate workflows with zero API keys while preserving the exact production code paths when keys are supplied.

## Consequences
- Live-key paths (Clerk, BrightData, live OpenAI) cannot be verified in keyless CI and must stay explicitly labeled as "Not verified" in `docs/STATUS.md`.
- Auth parity bugs can diverge between Clerk and local JWT if middleware or server actions assume Clerk-only APIs; always use `requireAuth()` / `getCurrentUserId()`.
