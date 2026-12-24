# Spec 005 — Cron Scheduling & Trigger API

- **Status:** Implemented (hardening complete)
- **Source files:** `actions/workflows/{updateWorkflowCron,removeWorkflowSchedule}.ts`, `app/api/workflows/cron/route.ts`, `app/api/workflows/execute/route.ts`, `lib/helper/appUrl.ts`
- **Related ADR:** `ADR-005`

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
| `Authorization` header | yes (`/execute`) | `String` | `Bearer <API_SECRET>` checked with `timingSafeEqual` | `"Bearer <secret>"` |

## 5. Business rules
- Only `PUBLISHED` workflows with non-null `executionPlan`, non-null `cron`, and `nextRunAt <= now` are selected by `/cron`.
- `nextRunAt` advances immediately when `/execute` starts to prevent duplicate triggers on the same slot.
- `WorkflowExecution.trigger` is recorded as `"CRON"`.

## 6. Acceptance criteria (Given / When / Then)
- **AC-01:** Given `"not a cron"`, when `updateWorkflowCron` runs, then it throws `"Invalid cron expression"`.
- **AC-02:** Given `"0 9 * * *"`, then `nextRunAt` is computed in UTC and strictly in the future.
- **AC-03:** Given missing or wrong `Bearer` header, when `GET /api/workflows/execute` is called, then it returns HTTP `401`.
- **AC-04:** Given a `DRAFT` workflow or missing `executionPlan`, then `/api/workflows/execute` returns HTTP `400`.

## 7. Technical requirements & constraints
- Uses `parseExpression` from `cron-parser` v4 (never `CronExpressionParser`).
- `timingSafeEqual` wrapped in `try/catch` to handle unequal buffer lengths safely.
- **Hardening applied (2026-12-21):** `app/api/workflows/cron/route.ts` validates `Bearer API_SECRET` with `crypto.timingSafeEqual`.

## 8. Out of scope
- In-process `node-cron` daemon, per-user timezone selectors, or webhook retry queues.
