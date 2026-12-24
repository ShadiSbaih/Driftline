# Test Sheet 002 — Workflow Editor & Execution Planning

Paired with `specs/002-workflow-editor-and-planning.md`.

- [x] **T-002-1 (AC-01):** `flowToExecutionPlan` returns `NO_ENTRY_POINT` when no `LAUNCH_BROWSER` node exists (verified via `npm run eval:code`).
- [x] **T-002-2 (AC-02):** `flowToExecutionPlan` returns `INVALID_INPUTS` when required input is empty and unconnected (verified via `npm run eval:code`).
- [x] **T-002-3 (AC-03):** `Launch → PageToHtml → ExtractText` yields 3 phases in order (verified via `npm run eval:code`).
- [ ] **T-002-4 (Parity):** All 12 `TaskType` entries exist in both `TaskRegistry` and `ExecutorRegistry`.
- [ ] **T-002-5 (AC-04):** Publish stores `status="PUBLISHED"` + `executionPlan`; unpublish resets to `"DRAFT"` and `executionPlan=null`.
- [ ] **T-002-6 (UI smoke):** Editor page `/workflow/editor/[workflowId]` loads saved nodes/edges and saves updates.
