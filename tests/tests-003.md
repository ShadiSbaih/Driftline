# Test Sheet 003 — Workflow Execution Engine

Paired with `specs/003-workflow-execution-engine.md`.

- [ ] **T-003-1 (AC-01):** End-to-end `scripts/integration-test.ts` passes (`COMPLETED`, 3 phases `COMPLETED`, `"Quotes to Scrape"` extracted, ≥ 3 logs persisted).
- [ ] **T-003-2 (AC-01):** `Workflow.lastRunId`, `lastRunStatus`, and `lastRunAt` match completed run.
- [ ] **T-003-3 (AC-02):** `assertPublicUrl` blocks `localhost`, `127.0.0.1`, `10.0.0.1`, `169.254.169.254`, `::1`, and `file://` when `ALLOW_PRIVATE_URLS` is unset.
- [ ] **T-003-4 (AC-03):** Browser closes on both passing and failing runs (no orphaned Chromium process).
- [ ] **T-003-5 (AC-04):** Race-condition guard preserves newer `lastRunStatus`.
- [x] **T-003-6 (Hardening):** `deliverViaWebhookExecutor.ts` calls `assertPublicUrl(url)` before `fetch(url)`.
- [ ] **T-003-7 (Unverified):** Live BrightData Scraping Browser & proxy authentication (no keys).
