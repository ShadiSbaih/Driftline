# Rules — Workflow Engine & Task Registries

One testable concern per rule. See `specs/002-workflow-editor-and-planning.md` and `specs/003-workflow-execution-engine.md`.

1. **Three-file parity for every task:** Every `TaskType` enum member in `types/task.ts` must exist in both `lib/workflow/task/registry.tsx` (`TaskRegistry`) and `lib/workflow/executor/registry.ts` (`ExecutorRegistry`).
2. **No switch dispatch:** Dispatch executors solely through `ExecutorRegistry[node.data.type]`; do not replace the registry with a `switch` statement.
3. **Runtime-only browser state:** `Browser` and `Page` instances live on `Environment` in memory only; never serialize them into `ExecutionPhase.inputs` or `outputs` JSON.
4. **Structured executor failure:** Every executor must catch its own errors, log via `environment.log.error(...)`, and return `false` instead of throwing an unhandled rejection.
5. **Sequential phase execution:** `executeWorkflow.ts` intentionally executes phases sequentially (`for (const phase of phases)`). Do not parallelize phases without updating `ADR-003` and ensuring browser-instance safety.
6. **Race-condition guard on `lastRunStatus`:** `finalizeWorkflowExecution` must update `Workflow.lastRunStatus` only when `workflow.lastRunId === executionId`.
7. **Deterministic planner:** `flowToExecutionPlan(nodes, edges)` must remain a pure function returning `NO_ENTRY_POINT` or `INVALID_INPUTS` errors rather than throwing on invalid flows.
8. **Server-side SSRF enforcement:** All network/browser executors (`launchBrowserExecutor.ts`, `navigateToUrlExecutor.ts`, `deliverViaWebhookExecutor.ts`) must call `assertPublicUrl(url)` before outbound requests.
