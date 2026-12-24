# ADR-004: No billing, no credits, no Stripe

- **Date:** 2026-12-13 (written down 2026-12-21)
- **Status:** Accepted
- **Decided by:** Shadi (project owner)

## Context

The tutorial that Driftline started from was a paid product with Stripe checkout and credits for each task. Driftline is a free personal tool.

## Decision

Remove all payment code: the Stripe library, the `/billing` page, the credit tables and the credit checks. Do not add them back.

## Why

Nobody pays for this app, so payment code brings only cost: more secret keys, more places to attack and more code to maintain.

## Options we rejected

| Option | Why we rejected it |
| --- | --- |
| Keep the Stripe code but hide it | Hidden code still needs keys, updates and security checks. An AI assistant could also think it is active and build on it. |

## Consequences

- `docs/archive/FRONTEND-NOTES.legacy.md` still talks about billing. It is history, not truth.
- If Driftline ever becomes a paid product, that needs a new ADR and a new spec first.
