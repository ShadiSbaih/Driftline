# Spec 005 — Cron Scheduling & Trigger API

- **Status:** Implemented (hardening complete)
- **Source files:** `actions/workflows/{updateWorkflowCron,removeWorkflowSchedule}.ts`, `app/api/workflows/cron/route.ts`, `app/api/workflows/execute/route.ts`, `lib/helper/appUrl.ts`
- **Tests:** `tests/tests-005.md`
- **Decisions:** `ADR-005`

## 1. North Star
Due published workflows trigger automatically on schedule with **zero duplicate runs** for the same cron slot, and `/api/workflows/execute` rejects any request lacking a valid constant-time `Bearer API_SECRET`.

## 2. Users
- **Authenticated owner** configuring or removing UTC cron expressions in `SchedulerDialog.tsx`.
- **External scheduler** (e.g. Vercel Cron) calling `GET /api/workflows/cron` and internal call to `GET /api/workflows/execute`.

## 3. User stories
1. As a user, I assign a valid UTC cron expression to a workflow and see its next run time; invalid cron expressions are rejected.
2. As a user, I remove a workflow's schedule, clearing `cron` and `nextRunAt`.
3. As a scheduler, I hit `/api/workflows/cron` to enqueue all due `PUBLISHED` workflows via `/api/workflows/execute?workflowId=...`.

## 4. Data fields
| Field | Required | Type | Rules | Example |
| --- | :---: | --- | --- | --- |
| `Workflow.cron` | no | `String?` | Valid `cron-parser` v4 expression (UTC) | `"0 9 * * *"` |
| `Workflow.nextRunAt` | no | `DateTime?` | Future UTC timestamp computed via `parseExpression` | `"2026-12-22T09:00:00.000Z"` |
| `Authorization` header | yes (`/cron` and `/execute`) | `String` | `Bearer <API_SECRET>` checked with `timingSafeEqual` | `"Bearer <secret>"` |

## 5. Business rules
- **R1:** `/cron` selects only `PUBLISHED` workflows with a `cron` value and `nextRunAt <= now`. `/execute` then refuses a workflow that has no saved `executionPlan`.
- **R2:** `nextRunAt` advances immediately when `/execute` starts to prevent duplicate triggers on the same slot.
- **R3:** `WorkflowExecution.trigger` is recorded as `"CRON"`.
- **R4:** Both routes need the header `Authorization: Bearer <API_SECRET>`.
- **R5:** A schedule must be a valid cron expression. It is read in UTC.

## 6. Acceptance criteria (Given / When / Then)
- **AC1** (R5): Given `"not a cron"`, when `updateWorkflowCron` runs, then it throws `"Invalid cron expression"`.
- **AC2** (R5): Given `"0 9 * * *"`, then `nextRunAt` is computed in UTC and strictly in the future.
- **AC3** (R4): Given missing or wrong `Bearer` header, when `/api/workflows/execute` or `/api/workflows/cron` is called, then it returns HTTP `401`.
- **AC4** (R1): Given a `DRAFT` workflow or missing `executionPlan`, then `/api/workflows/execute` returns HTTP `400`.
- **AC5** (R2): Given a due workflow, when `/execute` starts it, then `nextRunAt` moves to the next time slot.

## 7. Technical requirements & constraints
- Uses `parseExpression` from `cron-parser` v4 (never `CronExpressionParser`).
- `timingSafeEqual` wrapped in `try/catch` to handle unequal buffer lengths safely.
- **Hardening applied (2026-12-21):** `app/api/workflows/cron/route.ts` validates `Bearer API_SECRET` with `crypto.timingSafeEqual`.

## 8. Out of scope
- In-process `node-cron` daemon, per-user timezone selectors, or webhook retry queues.
