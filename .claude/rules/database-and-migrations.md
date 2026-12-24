# Rules — Database & Migrations (Prisma + PostgreSQL / Neon)

One testable concern per rule. See `docs/decisions/ADR-006-neon-postgres.md`.

1. **String status columns:** Store status/trigger/level fields as `String` and define allowed values in `types/*.ts` (log levels: `lib/log.ts`) (do not introduce native Prisma `enum` blocks without an updated ADR).
2. **Existing migrations are immutable:** Never edit or delete files under `prisma/migrations/`. Add a new migration for any schema change after human approval.
3. **No direct DB edits or resets:** Never edit database rows directly in production/dev consoles for schema fixes and never run `prisma migrate reset` without explicit human approval.
4. **Update architecture & specs together:** Any schema change requires updating `docs/ARCHITECTURE.md` and the affected spec's "Data fields" section in the same task.
5. **Cascade safety:** `WorkflowExecution`, `ExecutionPhase`, and `ExecutionLog` use `onDelete: Cascade`; confirm intended cascade impact before modifying relations.
6. **Composite unique keys:** Preserve `@@unique([name, userId])` on `Workflow` and `@@unique([userId, name])` on `Credential` (`deleteCredential` and `extractDataWithAiExecutor` rely on `userId_name`).
