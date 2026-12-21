# ADR-004 — Remove Billing, Credits, and Stripe (Personal Free Edition)

- **Status:** Accepted
- **Date:** 2026-12-13 (documented 2026-12-21)

## Context
The original tutorial modeled a paid SaaS with Stripe checkout, credit balances, and credit deductions per task. Driftline in this repository is built for personal, free use.

## Decision
Remove all Stripe SDK code, `/billing` routes, credit-balance tables/UI, and credit checks from workflow execution. Document this clearly so agents do not resurrect billing code from tutorial memory or stale notes.

## Reasoning (WHY)
Removing unused billing infrastructure eliminates payment-key requirements, reduces attack surface and maintenance overhead, and keeps the data model focused on scraping workflows (6 clean Prisma models).

## Consequences
- Old references in `docs/archive/FRONTEND-NOTES.legacy.md` (mentioning `types/billing.ts`, `lib/stripe/`, `/billing`, task credit costs) are obsolete and must be ignored.
- If the app ever becomes a multi-tenant paid product, a brand-new spec and ADR must be written from scratch.
