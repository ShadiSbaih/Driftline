# Rules — Testing, Validation & Evals

Two-level validation applies (per project methodology): **unit/feature checks** + **end-to-end integration & eval checks**.

1. **Required checks after code changes:**
   - Any TypeScript change: `npm run typecheck` (`tsc --noEmit`).
   - Any UI/action/route change: `npm run lint`.
   - Any change to `lib/workflow/executor/extractDataWithAiExecutor.ts`, `lib/workflow/executionPlan.ts`, or `evals/*`: `npm run eval:code`.
   - Any change to `lib/workflow/`, `lib/encryption.ts`, `lib/auth.ts`, `app/api/auth/`, `actions/credentials/`, `lib/analytics/` or `actions/analytics/`: `npm run test:specs` (no database, no keys; needs Chrome for the browser tests).
   - Any change to `lib/workflow/executeWorkflow.ts`, `prisma/schema.prisma`, or `lib/encryption.ts`: `npm run test:integration` (local fixture server on `127.0.0.1:3456`, no API keys needed). **It deletes every row in the database of `DATABASE_URL`: use a throwaway database only.**
2. **Test data discipline:** Use invented fixture data only in `scripts/integration-test.ts` and `evals/cases.json` — never copy real user/customer records or real API keys.
3. **Separate-dimension eval grading:** When running AI extraction evals (`evals/run_evals.ts`), inspect every dimension independently (`json_validity`, `schema_accuracy`, `no_hallucination`, `prompt_injection_safety`, `secret_redaction`, `unknown_state_handling`, `workflow_plan_validity`). Never collapse scores into a single pass/fail average.
4. **Code grader is mandatory:** Deterministic code checks always run before any optional AI judge or human calibration check.
5. **Report unverified paths honestly:** Paths requiring live keys (Clerk sign-in, BrightData, live OpenAI) must be labeled "Not verified" with the reason (for example "no live keys" or "no log") in `STATUS.md` and release notes.
