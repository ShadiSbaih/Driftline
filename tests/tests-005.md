# Test Sheet 005 — Cron Scheduling & Trigger API

Paired with `specs/005-cron-scheduling-and-api.md`.

- [ ] **T-005-1 (AC-01):** Invalid cron string rejected by `parseExpression` (covered in `scripts/integration-test.ts`).
- [ ] **T-005-2 (AC-02):** `"0 9 * * *"` produces future UTC `nextRunAt` (covered in `scripts/integration-test.ts`).
- [ ] **T-005-3 (AC-03):** `GET /api/workflows/execute` without valid `Bearer API_SECRET` returns `401` (including mismatched length).
- [ ] **T-005-4 (AC-04):** `GET /api/workflows/execute` for missing ID returns `404`; for `DRAFT` workflow returns `400`.
- [ ] **T-005-5 (Duplicate guard):** Running `/execute` advances `nextRunAt` to the next UTC slot.
- [x] **T-005-6 (Hardening):** `GET /api/workflows/cron` enforces constant-time `Bearer API_SECRET` check.
