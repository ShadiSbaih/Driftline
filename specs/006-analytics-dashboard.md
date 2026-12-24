# Spec 006 — Analytics Dashboard

- **Status:** Implemented
- **Source files:** `actions/analytics/{getPeriods,getStatsCardValues,getWorkflowExecutionStats}.ts`, `lib/analytics/period.ts`, `types/analytics.ts`, `app/(dashboard)/page.tsx`, `app/(dashboard)/home/_components/*.tsx`
- **Tests:** `tests/tests-006.md`
- **Decisions:** `ADR-004`

## 1. North Star
An authenticated user views accurate monthly totals (`workflowExecutions`, `phaseExecutions`) and daily `{ date, success, failed }` execution counts scoped strictly to their `userId`, with zero billing/credit widgets.

## 2. Users
- **Authenticated owner** on desktop or mobile browser, English UI.

## 3. User stories
1. As a user, I pick a month/year period from January of the year of my first execution up to the current month.
2. As a user, I see summary cards for total workflow executions and total phase executions in the selected period.
3. As a user, I view a daily chart comparing `COMPLETED` (`success`) vs `FAILED` (`failed`) runs.

## 4. Data fields
| Type / Field | Required | Type | Rules | Example |
| --- | :---: | --- | --- | --- |
| `Period.year` | yes | `number` | Full year | `2026` |
| `Period.month` | yes | `number` | 0-indexed (`0`–`11`) | `11` |
| `StatsCardValues` | yes | object | `{ workflowExecutions: number, phaseExecutions: number }` | `{ workflowExecutions: 12, phaseExecutions: 36 }` |
| `ExecutionStats` | yes | object[] | `{ date: "YYYY-MM-DD", success: number, failed: number }` | `{ date: "2026-12-21", success: 3, failed: 0 }` |

## 5. Business rules
- **R1:** All queries filter by `userId` from `requireAuth()`.
- **R2:** If the user has no executions yet, `getPeriods()` returns the current `{ year, month }` only.
- **R3:** Daily aggregation runs in JavaScript for database independence.
- **R4:** Only `"COMPLETED"` increments `success` and `"FAILED"` increments `failed` (`"RUNNING"` is excluded from both).
- **R5:** Months and days are counted in UTC, like the schedules in `specs/005-cron-scheduling-and-api.md`. The numbers do not depend on the server's time zone.

## 6. Acceptance criteria (Given / When / Then)
- **AC1** (R2): Given a user with zero executions, when `getPeriods()` runs, then it returns a single entry for the current month.
- **AC2** (R3, R4): Given 2 completed and 1 failed execution on `2026-12-21`, when `getWorkflowExecutionStats` runs, then that day's bucket equals `{ date: "2026-12-21", success: 2, failed: 1 }`.
- **AC3** (R1): Given another user's executions exist in PostgreSQL, then they are never included in `getStatsCardValues` or `getWorkflowExecutionStats`.
- **AC4** (R5): Given runs in the first and last minutes of a month in UTC, when the dashboard shows that month on a server in any time zone, then the chart has every day of the month and both the chart and the cards count all these runs.

## 7. Technical requirements & constraints
- Uses Prisma `aggregate` + `count` + `findMany` scoped by `userId`.
- Chart rendered with `recharts` (`ExecutionStatusChart.tsx`).
- No credit/billing metrics (`ADR-004`).

## 8. Out of scope
- CSV/PDF export of analytics, real-time WebSocket/SSE dashboard streaming, or cross-user admin reporting.
