# ADR-001 — Store Status, Trigger, and Log Level as SQLite Strings

- **Status:** Accepted
- **Date:** 2026-12-13 (documented 2026-12-21)

## Context
Driftline uses Prisma 5.22 with the SQLite connector (`file:./dev.db`). Prisma's SQLite connector rejects `enum` declarations with error `P1012`.

## Decision
Store `Workflow.status`, `WorkflowExecution.status`, `WorkflowExecution.trigger`, `ExecutionPhase.status`, and `ExecutionLog.logLevel` as plain `String` columns in `prisma/schema.prisma`, and define TypeScript enums/unions in `types/workflow.ts` and `types/log.ts`.

## Reasoning (WHY)
Keeping SQLite enables zero-setup local personal use without requiring a running PostgreSQL or MySQL server. Using TS enums/unions preserves developer ergonomics and compile-time comparisons without blocking `prisma generate`.

## Consequences
- Database itself does not enforce enum value constraints; Zod schemas and TypeScript code must enforce valid values.
- If the project migrates to PostgreSQL in the future, re-evaluate promoting these columns to native DB enums.
