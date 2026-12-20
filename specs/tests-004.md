# Test Sheet 004 — AI Data Extraction

Paired with `specs/004-ai-data-extraction.md` and `evals/rubric.md`.

- [ ] **T-004-1 (AC-01):** Empty `Content` or `Prompt` logs `"Content and Prompt are required"` and returns `false`.
- [ ] **T-004-2 (AC-01):** Unknown credential name logs `"Credential not found"` and returns `false`.
- [ ] **T-004-3 (AC-01):** Corrupted ciphertext logs `"Cannot decrypt credential"` and returns `false`.
- [x] **T-004-4 (AC-02):** Keyless fallback returns valid JSON matching `mockExtractedData` (verified via `npm run eval:code`).
- [ ] **T-004-5 (AC-03/04 — Unverified):** Live `evals/run_evals.ts --mode live --trials 3` meets per-dimension thresholds in `evals/rubric.md` (requires `OPENAI_API_KEY`).
- [ ] **T-004-6 (Calibration — Unverified):** Human spot-check completed on `evals/results/human_calibration_sample.csv`.
