# Status — Driftline

> Updated: 2026-12-21 (`DESIGN.md` UI migration + AI dev workflow rule update complete).
> Answers Brain Question #2/#3 (**Where are we now?**) and Question #4 (**Where are we going?**).

## Snapshot

| Area | Status | Spec | Notes |
| --- | --- | --- | --- |
| Auth & Encrypted Credentials | Implemented & hardened | `specs/001-auth-and-credentials.md` | Dual auth (Clerk / Local JWT) + `aes-256-cbc`. Production `secure` cookie flag enabled; `createCredential` omits `value`. |
| Workflow Editor & Planner | Implemented & eval-checked | `specs/002-workflow-editor-and-planning.md` | 12 tasks registered in `TaskRegistry` & `ExecutorRegistry`; `eval:code` planner `3/3` PASS. |
| Workflow Execution Engine | Implemented & hardened | `specs/003-workflow-execution-engine.md` | Sequential runner, logs, race guard on `lastRunStatus`. `deliverViaWebhookExecutor.ts` now enforces `assertPublicUrl`. |
| AI Data Extraction | Implemented & eval-checked | `specs/004-ai-data-extraction.md` | `gpt-4o-mini` JSON mode + keyless mock fallback. `eval:code` `json_validity 1/1`, `schema_accuracy 1/1` PASS. |
| Cron Scheduling & API | Implemented & hardened | `specs/005-cron-scheduling-and-api.md` | `cron-parser` v4 `parseExpression`; both `/cron` and `/execute` enforce constant-time `Bearer API_SECRET`. |
| Analytics Dashboard | Implemented | `specs/006-analytics-dashboard.md` | Period selector, execution & phase counts, daily `{success, failed}` chart. |
| Brain OS & Governance | Complete | `CLAUDE.md`, `.claude/`, `docs/` | Index, 6 rules (incl. `design-system.md`), 3 skills, 3 agents, 2 cross-platform Node hooks, 5 ADRs, `.eslintrc.json`, CI workflow. |
| Design System & UI | Migrated to `DESIGN.md` | `docs/DESIGN.md`, `.claude/rules/design-system.md` | Cream parchment palette (`#fbfaf9`), inset stone hairline cards, pill buttons, `Inter` 400/500/600, light default + warm dark mode, flat SVG accents (`StorybookAccents.tsx`). |
| Agent/AI Evals | Verified (`code` mode) | `evals/README.md` | `eval:code` passing (`0` failures, `$0.0000`), first row written to `evals/results/leaderboard.csv`. |

## Environment readiness & verification (2026-12-21)

- `git init`: **Done** (`.git/` initialized; no commit created yet).
- `node_modules/`: **Installed** via `npm install --ignore-scripts` (with `lucide-react` and `date-fns` cleanly repaired).
- `prisma/schema.prisma`: **Updated** to `provider = "postgresql"` (Neon PostgreSQL per `ADR-001`).
- `npx prisma generate`: **Pending** against updated PostgreSQL schema.
- Schema push to Neon: **Pending** Neon project selection / fresh `DATABASE_URL` in `.env.local`.
- `npm run typecheck`: **PASS** (`tsc --noEmit`, exit `0`).
- `npm run lint`: **PASS** (`next lint` with `.eslintrc.json`, zero warnings/errors).
- `npm run eval:code`: **PASS** (`workflow_plan_validity: 3/3`, `json_validity: 1/1`, `schema_accuracy: 1/1`, `$0.0000`).
- `npm run build`: **PASS** (Next.js 14.2.5 compiled all 13 routes cleanly with placeholder build env vars).

## Not verified yet

- `npm run test:integration` — requires `.env.local` with PostgreSQL `DATABASE_URL`, and Chromium binary or remote CDP `BRIGHTDATA_WS_URL` (e.g. Browserless.io).
- Live Neon PostgreSQL push & round-trip CRUD verification (awaiting Neon project / rotated `DATABASE_URL`).
- Live Clerk sign-in / sign-up (no keys).
- Live BrightData Scraping Browser & authenticated proxy (no keys).
- Live OpenAI `gpt-4o-mini` extraction & `npm run eval:ai -- --trials 3` (no key).

## Security hardening applied (2026-12-21)

All 4 findings from the initial audit (`ADR-005`) are now closed:

1. `lib/workflow/executor/deliverViaWebhookExecutor.ts` — calls `assertPublicUrl(url)` before `fetch(url)`.
2. `app/api/workflows/cron/route.ts` — enforces constant-time `Bearer API_SECRET` check (`timingSafeEqual`).
3. `app/api/auth/register/route.ts` & `login/route.ts` — set `secure: process.env.NODE_ENV === "production"` on `driftlinetoken`.
4. `actions/credentials/createCredential.ts` — projects `{ id, name, createdAt }` only (no encrypted `value` returned).

## Contradictions / Needs Human Review

- None between active docs and code (`FRONTEND-NOTES.md` archived to `docs/archive/FRONTEND-NOTES.legacy.md`, audit logged in `docs/CONTEXT-AUDIT.md`).

## Next (prioritized roadmap)

1. Connect Neon PostgreSQL (`DATABASE_URL` in `.env.local`), push schema (`npx prisma db push`), run `npx prisma generate`, and verify creating a workflow end-to-end.
2. Create initial git commit once you review `git status` (note: do not stage `.env.local` or any local DB file — both are gitignored).
3. Run live AI evaluation (`npm run eval:ai -- --trials 3`) when `OPENAI_API_KEY` is configured and calibrate on `evals/results/human_calibration_sample.csv`.
4. Consider replacing fire-and-forget execution with a durable queue if deploying to serverless environments.
5. Upgrade `next@14.2.5` to a patched release (flagged by npm deprecation/security warning during install).
