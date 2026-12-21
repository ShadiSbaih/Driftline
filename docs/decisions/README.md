# Architecture Decision Records (ADRs)

ADRs record **decisions and WHY they were made** (the reason matters more than the decision itself because business context changes over time).

## Index

| ADR | Title | Status |
| --- | --- | --- |
| `ADR-001` | [PostgreSQL (Neon) & String Status Fields](ADR-001-postgres-string-status.md) | Accepted |
| `ADR-002` | [Keyless Fallbacks for Auth, Browser, and AI](ADR-002-keyless-fallbacks.md) | Accepted |
| `ADR-003` | [Sequential Execution & Redundant `lastRun*` Fields](ADR-003-sequential-execution.md) | Accepted |
| `ADR-004` | [Remove Billing / Stripe for Personal Free Edition](ADR-004-no-billing-free-edition.md) | Accepted |
| `ADR-005` | [SSRF Guard & API Auth Boundaries](ADR-005-ssrf-guard-and-auth-boundaries.md) | Accepted (gaps tracked) |

## ADR template

```markdown
# ADR-NNN — Title

- **Status:** Proposed | Accepted | On hold | Superseded
- **Date:** YYYY-MM-DD

## Context
[What problem or constraint triggered this decision?]

## Decision
[What we chose.]

## Reasoning (WHY)
[Why this choice fits our business/product context better than alternatives.]

## Consequences
[Trade-offs, risks, and what to revisit if context changes.]
```
