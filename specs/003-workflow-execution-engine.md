# Spec 003: Running a workflow

- **Status:** Implemented
- **Tests:** `tests/tests-003.md`
- **Decisions:** `ADR-002`, `ADR-003`, `ADR-005`
- **Code:** `lib/workflow/executeWorkflow.ts`, `lib/workflow/browser.ts`, `lib/workflow/urlGuard.ts`, `lib/workflow/executor/`, `lib/log.ts`, `actions/workflows/runWorkflow.ts`

## 1. North Star

Every run ends with a clear result: **each phase has a status, its data and its logs, and no browser stays open**.

## 2. Users

- The workflow owner, who starts a run by hand and reads its result on `/workflow/runs/[workflowId]/[executionId]`.
- The external scheduler, which starts runs through `specs/005-cron-scheduling-and-api.md`.

## 3. User stories

1. As an owner, I run a draft from the canvas, or a published workflow from its saved plan.
2. As an owner, I open a run and see the status, time, inputs, outputs and logs of every phase.
3. As the person who hosts Driftline, I want private addresses blocked, so that a workflow cannot look inside my network.

## 4. Data fields

| Field | Allowed values | Example |
| --- | --- | --- |
| `WorkflowExecution.trigger` | `MANUAL`, `CRON` | `MANUAL` |
| `WorkflowExecution.status` | `RUNNING`, `COMPLETED`, `FAILED` | `COMPLETED` |
| `ExecutionPhase.status` | `PENDING`, `RUNNING`, `COMPLETED`, `FAILED` | `COMPLETED` |
| `ExecutionPhase.number` | 1, 2, 3 ... | `1` |
| `ExecutionLog.logLevel` | `info`, `error` | `info` |

## 5. Business rules

- **R1:** Phases run one after another, in the order of their number.
- **R2:** The first failed phase stops the run. The run is `FAILED` and later phases stay `PENDING`.
- **R3:** An empty input takes the value of the output that is connected to it.
- **R4:** Before the browser or a webhook opens an address, the URL guard checks it. Private and local addresses are blocked.
- **R5:** Only `http` and `https` addresses are allowed.
- **R6:** `ALLOW_PRIVATE_URLS=true` turns the guard off. It is only for local tests, never for production.
- **R7:** Every phase saves its status, inputs, outputs and logs.
- **R8:** When a run finishes, good or failed, the engine closes the browser.
- **R9:** An old run never changes the "last run" status of a newer run.

## 6. Exact messages (in the phase log)

| When | Message |
| --- | --- |
| The address is private | `Private URL blocked: <address>` |
| The name points to a private address | `URL resolves to a private address: <address>` |
| The address is not http or https | `Only http(s) URLs are allowed: <address>` |
| The text is not an address | `Invalid URL: <address>` |
| The CSS selector finds nothing | `Element not found` |

## 7. Acceptance criteria

| ID | Rule | Given / when / then |
| --- | --- | --- |
| **AC1** | R1, R3, R7 | Given a local test page and the workflow `Launch browser`, `Get HTML from page`, `Extract text from element`, when it runs, then every phase is `COMPLETED`, the text is `Quotes to Scrape` and at least 3 logs are saved. |
| **AC2** | R4 | Given the guard is on, when an address is private in any spelling, then it is blocked. A public address is allowed. |
| **AC3** | R8 | Given a run finishes, when we look at the browser, then it is closed. |
| **AC4** | R9 | Given run 2 started after run 1, when run 1 finishes, then the workflow still shows the status of run 2. |
| **AC5** | R2, R8 | Given phase 3 of 4 fails, when the run ends, then phase 4 is `PENDING`, the run is `FAILED` and the browser is closed. |
| **AC6** | R4 | Given a webhook with a private address, when the phase runs, then it fails, no request is sent and the log has the message from section 6. |
| **AC7** | R5 | Given an address that is empty, broken or not http(s), when the guard checks it, then it is refused. |

## 8. Technical limits

- The browser and its page live only in memory. They are never saved to the database.
- The guard checks the address that the user typed. It does not check again after a redirect (`ADR-005`).

## 9. Out of scope

- Running phases in parallel.
- Trying a failed phase again by itself.
- Separate workers or a job queue.
- Solving CAPTCHAs.
