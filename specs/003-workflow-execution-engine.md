# Spec 003 — Workflow Execution Engine

- **Status:** Implemented (hardening complete)
- **Source files:** `lib/workflow/executeWorkflow.ts`, `lib/workflow/browser.ts`, `lib/workflow/urlGuard.ts`, `lib/workflow/executor/*.ts`, `lib/log.ts`, `actions/workflows/runWorkflow.ts`
- **Related ADR:** `ADR-002`, `ADR-003`, `ADR-005`

## 1. North Star
Every triggered execution (`MANUAL` or `CRON`) runs phases in order, persists phase inputs/outputs and timestamped logs in PostgreSQL (Neon), closes the browser instance in all exit paths, and updates `Workflow.lastRun*` without stale race overwrites.

## 2. Users
- **Authenticated owner** triggering manual runs from UI (`runWorkflow`) and viewing `/workflow/runs/[workflowId]/[executionId]`.
- **Execution API** triggering `CRON` runs (`specs/005`).

## 3. User stories
1. As a user, I run a draft (validating live canvas definition) or published workflow (using saved `executionPlan`).
2. As a user, I inspect every phase's status, duration, inputs, outputs, and `info`/`error` logs.
3. As a system owner, I expect private/loopback/link-local URLs to be blocked by default so scraped URLs cannot probe internal networks.

## 4. Data fields
| Model / Field | Required | Type | Rules | Example |
| --- | :---: | --- | --- | --- |
| `WorkflowExecution.trigger` | yes | `String` | `"MANUAL"` or `"CRON"` | `"MANUAL"` |
| `WorkflowExecution.status` | yes | `String` | `"RUNNING"`, `"COMPLETED"`, `"FAILED"` | `"COMPLETED"` |
| `WorkflowExecution.definition` | no | `String?` | Snapshot of flow JSON at run time | `'{"nodes":[...]}'` |
| `ExecutionPhase.status` | yes | `String` | `"PENDING"`, `"RUNNING"`, `"COMPLETED"`, `"FAILED"` | `"COMPLETED"` |
| `ExecutionPhase.number` | yes | `Int` | 1-based phase sequence | `1` |
| `ExecutionLog.logLevel` | yes | `String` | `"info"` or `"error"` | `"info"` |

## 5. Business rules
- Phases execute sequentially; the first failing phase stops remaining phases and marks the execution `FAILED`.
- Upstream node outputs feed downstream inputs when a node input is empty and connected by an edge.
- `Workflow.lastRunStatus` is updated only if `Workflow.lastRunId === executionId` (race-condition guard).
- `ALLOW_PRIVATE_URLS=true` is strictly for local dev/tests; default is blocked.

## 6. Acceptance criteria (Given / When / Then)
- **AC-01:** Given the demo workflow targeting `http://127.0.0.1:3456` with `ALLOW_PRIVATE_URLS=true`, when `executeWorkflow` finishes, then status is `COMPLETED`, all 3 phases are `COMPLETED`, `extracted text === "Quotes to Scrape"`, and ≥ 3 logs are persisted.
- **AC-02:** Given a URL pointing to `127.0.0.1` or `169.254.169.254` with `ALLOW_PRIVATE_URLS` unset, when `LAUNCH_BROWSER` or `NAVIGATE_TO_URL` runs, then `assertPublicUrl` throws and the phase fails cleanly with an error log.
- **AC-03:** Given any execution finishes (success or failure), then `environment.browser.close()` is attempted.
- **AC-04 (EARS):** If an execution completes after a newer execution already started, then the engine shall not overwrite `Workflow.lastRunStatus`.

## 7. Technical requirements & constraints
- Sequential execution (`ADR-003`) using shared in-memory `Browser`/`Page` on `Environment`.
- `revalidatePath("/workflows/runs")` wrapped in `try/catch` so headless script tests succeed outside RSC context.
- **Hardening applied (2026-12-21):** `lib/workflow/executor/deliverViaWebhookExecutor.ts` calls `assertPublicUrl(url)` before `fetch(url)`.

## 8. Out of scope
- Parallel phase execution, automatic retry/backoff policies, distributed worker queues, or CAPTCHA solving.
