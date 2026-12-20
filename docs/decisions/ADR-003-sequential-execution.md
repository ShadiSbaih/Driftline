# ADR-003 — Sequential Phase Execution & Redundant `lastRun*` Fields

- **Status:** Accepted
- **Date:** 2026-12-13 (documented 2026-12-21)

## Context
`flowToExecutionPlan` groups workflow nodes into numbered phases, and each workflow card on `/workflows` needs to display the latest execution status and timestamp efficiently.

## Decision
1. Execute phases strictly **sequentially** inside `lib/workflow/executeWorkflow.ts`, stopping immediately on the first failed phase.
2. Cache `lastRunAt`, `lastRunId`, and `lastRunStatus` directly on `Workflow` (protected by a `lastRunId === executionId` race-condition guard in `finalizeWorkflowExecution`).

## Reasoning (WHY)
Scraping tasks share a single mutable Puppeteer `Browser`/`Page` runtime handle that cannot be safely serialized or mutated concurrently across parallel steps. Denormalizing `lastRun*` keeps the workflow list query simple and fast without joining/aggregating `WorkflowExecution` on every render.

## Consequences
- Long multi-branch workflows run slower than parallel execution would.
- `Workflow.lastRun*` must always be updated through `executeWorkflow.ts`; manual DB edits can cause stale status display.
- Revisit if workflows move to isolated stateless workers or a durable queue.
