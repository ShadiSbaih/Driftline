# Context Audit — Broken Brain Repair Log

Created: 2026-12-21 (methodology: Lecture 10 — *Fixing a Broken Brain*).

Before adopting the Brain OS, the repository contained conflicting statements across `FRONTEND-NOTES.md`, `README.md`, and the actual codebase. Per the precedence rule, **actual code was treated as the source of truth** and `FRONTEND-NOTES.md` was archived to `docs/archive/FRONTEND-NOTES.legacy.md`.

## Contradictions found and resolved

| # | Topic | Stale claim (`FRONTEND-NOTES.md`) | Ground truth in code | Resolution |
| --- | --- | --- | --- | --- |
| 1 | Stripe / Billing / Credits | Listed `types/billing.ts`, `lib/stripe/`, `/billing`, `UserAvailableCreditsBadge.tsx`, and Stripe API version error. | None exist in the repo. `DesktopSidebar.tsx` only links `/`, `/workflows`, `/credentials`. | Documented removal in `docs/decisions/ADR-004-no-billing-free-edition.md`; forbidden in `.claude/rules/code-conventions.md`. |
| 2 | Prisma `enum WorkflowStatus` (`P1012`) | Claimed `prisma/schema.prisma` fails `prisma generate` due to SQLite enum. | `prisma/schema.prisma` uses `status String @default("DRAFT")` with zero `enum` blocks. | Documented in `ADR-001` and `.claude/rules/database-and-migrations.md`. |
| 3 | `CronExpressionParser` TS error | Claimed `updateWorkflowCron.ts` and `execute/route.ts` fail on missing `CronExpressionParser`. | Both files import `{ parseExpression } from "cron-parser"`. | Recorded rule in `.claude/rules/code-conventions.md` (`parseExpression` for v4). |
| 4 | Missing `phases` & `userId` on `ExecutionEnvironment` | Claimed `deliverViaWebhookExecutor.ts` and `extractDataWithAiExecutor.ts` fail typecheck. | `types/executor.ts` defines both `userId: string` and `phases: Record<string, PhaseEnvironment>`. | Documented accurately in `docs/ARCHITECTURE.md` and `specs/003`. |
| 5 | Secret/SSRF coverage gap | Undocumented. | `launchBrowserExecutor.ts` & `navigateToUrlExecutor.ts` call `assertPublicUrl`, while `deliverViaWebhookExecutor.ts` does not; `/api/workflows/cron` has no auth check; local auth cookies lack `secure` flag. | Logged as tracked security gaps in `docs/STATUS.md`, `ADR-005`, and `.claude/rules/security-boundaries.md`. |
| 6 | Environment state | Assumed `node_modules` and `prisma/dev.db` exist. | Neither exists locally and repo is not yet a git repository. | Disclosed honestly in `docs/STATUS.md` ("Not verified yet"). |

## Four-Question Check (retention rule)

Every retained top-level Brain/doc file answers at least one of the 4 Brain Questions:
- *Why does it exist? / Main goal?* → `docs/PRODUCT.md`
- *Where are we now?* → `docs/STATUS.md`, `docs/CONTEXT-AUDIT.md`
- *Where are we going?* → `docs/STATUS.md#next`, `specs/README.md`
- *How is it built & why?* → `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/decisions/ADR-*.md`, `.claude/rules/`
