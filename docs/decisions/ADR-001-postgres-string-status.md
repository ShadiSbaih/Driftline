# ADR-001 — PostgreSQL (Neon) with String Status, Trigger, and Log Level Columns

- **Status:** Accepted
- **Date:** 2026-12-21

## Context
Driftline uses Prisma 5.22 backed by **PostgreSQL on Neon** (`DATABASE_URL="postgresql://..."`). All status, trigger, and log-level columns are modeled as plain `String` columns paired with TypeScript enums/unions in `types/workflow.ts` and `types/log.ts`.

## Decision
1. Use **PostgreSQL (Neon)** as the primary database (`provider = "postgresql"` in `prisma/schema.prisma`).
2. Store `Workflow.status`, `WorkflowExecution.status`, `WorkflowExecution.trigger`, `ExecutionPhase.status`, and `ExecutionLog.logLevel` as plain `String` columns, and define allowed values in `types/workflow.ts` and `types/log.ts`.

## Reasoning (WHY)
- **Neon PostgreSQL** persists data across both local development and serverless deployments (e.g. Vercel), unlike local file databases.
- Keeping status/trigger/level columns as `String` keeps the Prisma schema simple, avoids rigid DB-level enum migrations when adding new statuses, and stays portable across any Postgres-compatible environment.

## Consequences
- The database itself does not enforce enum value constraints; Zod schemas and TypeScript code must enforce valid values.
- Existing legacy SQLite migration files remain untouched under `prisma/migrations/` until a fresh PostgreSQL baseline migration is approved.
- Promoting these columns to native PostgreSQL `enum` types can be reconsidered if strict DB-level enforcement is later required.
