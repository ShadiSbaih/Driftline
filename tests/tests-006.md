# Test Sheet 006 — Analytics Dashboard

Paired with `specs/006-analytics-dashboard.md`.

- [ ] **T-006-1 (AC-01):** User with no executions receives single current-month period from `getPeriods()`.
- [ ] **T-006-2 (AC-02):** `getWorkflowExecutionStats` fills every day in the period and counts `COMPLETED` as `success`, `FAILED` as `failed`, ignoring `RUNNING`.
- [ ] **T-006-3 (AC-03):** Data isolation verified between two distinct `LocalUser` accounts.
- [ ] **T-006-4 (UI smoke):** Home dashboard renders period selector, stats cards, and execution chart without errors or billing widgets.
