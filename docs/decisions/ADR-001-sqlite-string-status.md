# ADR-001: Use SQLite and store statuses as text

- **Date:** 2026-12-13 (written down 2026-12-21)
- **Status:** Superseded by `ADR-006` on 2026-12-21
- **Decided by:** Shadi (project owner)

> This record is history. It was removed when the database changed, and was restored from git (commit `60b3858`) so that the first reason is not lost. Follow `ADR-006` today.

## Context

Driftline is a personal tool. It must start on one computer with no setup. Prisma 5.22 with SQLite refuses `enum` columns (error `P1012`).

## Decision

1. Keep the data in a local SQLite file.
2. Store every status, trigger and log level as a plain `String`. Keep the allowed values in `types/`.

## Why

SQLite needs no database server, so a new user can start at once. TypeScript still checks the allowed values when we write code.

## Options we rejected

| Option | Why we rejected it |
| --- | --- |
| A PostgreSQL or MySQL server from the first day | The user would have to install and run a server before the first workflow. |
| Database `enum` columns | SQLite with Prisma does not support them. |

## Consequences

- The database accepts any text as a status, so our code must check the values.
- If we leave SQLite, we must look at this decision again. That happened in `ADR-006`.
