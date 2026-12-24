# ADR-006: Move to PostgreSQL on Neon, keep statuses as text

- **Date:** 2026-12-21
- **Status:** Accepted. Replaces `ADR-001`
- **Decided by:** Shadi (project owner)

## Context

`ADR-001` chose a local SQLite file. A local file does not survive on serverless hosting such as Vercel, so the data would be lost after a deploy.

## Decision

1. Use PostgreSQL hosted on Neon as the only database.
2. Keep every status, trigger and log level as a plain `String`. The allowed values stay in our TypeScript code: `types/`, and `lib/log.ts` for log levels.

## Why

The same database now works on a local computer and on a hosted copy. Text columns still make sense: we can add a new status without a database change.

## Options we rejected

| Option | Why we rejected it |
| --- | --- |
| Stay on SQLite | The data does not survive on serverless hosting. |
| PostgreSQL `enum` columns | PostgreSQL supports them, but every new status would need a migration. |

## Consequences

- The user now needs a `DATABASE_URL` before the first start. This is the one service with no keyless fallback (`ADR-002`).
- The database accepts any text as a status, so our code must check the values.
- The old SQLite migration stays in `prisma/migrations/` until a new PostgreSQL migration is approved.
