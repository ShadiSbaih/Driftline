# Architecture Decision Records (ADRs)

ADRs record **decisions and WHY they were made** (the reason matters more than the decision itself because business context changes over time).

## Index

| ADR | Title | Status |
| --- | --- | --- |
| `ADR-001` | [SQLite & statuses as text](ADR-001-sqlite-string-status.md) | Superseded by `ADR-006` |
| `ADR-002` | [Keyless Fallbacks for Auth, Browser, and AI](ADR-002-keyless-fallbacks.md) | Accepted |
| `ADR-003` | [Sequential Execution & Redundant `lastRun*` Fields](ADR-003-sequential-execution.md) | Accepted |
| `ADR-004` | [Remove Billing / Stripe for Personal Free Edition](ADR-004-no-billing-free-edition.md) | Accepted |
| `ADR-005` | [SSRF Guard & API Auth Boundaries](ADR-005-ssrf-guard-and-auth-boundaries.md) | Accepted |
| `ADR-006` | [Neon PostgreSQL, statuses stay text](ADR-006-neon-postgres.md) | Accepted, replaces `ADR-001` |

## ADR template

```markdown
# ADR-NNN: Title

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | On hold | Superseded by ADR-NNN
- **Decided by:** [a person, never an AI]

## Context
[What problem started this decision?]

## Decision
[What we chose.]

## Why
[The reason. This is the most important part.]

## Options we rejected
[Each option, and why we said no.]

## Consequences
[What becomes harder, and when to look at this again.]
```

Never rewrite an accepted decision. Write a new ADR and mark the old one as superseded.
