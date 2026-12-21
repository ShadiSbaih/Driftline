# Driftline — Project Brain Index

<!-- Loaded at the start of every session. Keep it short (index, not data warehouse).
     Apply the line test: "If I delete this line, could an agent make a mistake?" -->

## What this project is

Driftline is a personal, free visual web-scraping workflow builder (no billing, credits, or Stripe).
Stack: Next.js 14.2.5 (App Router, TypeScript), Prisma 5.22 + PostgreSQL (Neon), React Flow, Tailwind/shadcn, Puppeteer + Cheerio, optional Clerk auth, optional OpenAI-compatible AI (`AI_BASE_URL` / `AI_MODEL` / `AI_API_KEY`, default `gpt-4o-mini`).

## The 4 Brain Questions (routing)

| Question | Go to |
| --- | --- |
| Why does this project exist? / Main goal? | `docs/PRODUCT.md` |
| Where are we now? (verified, gaps, risks) | `docs/STATUS.md` |
| Where are we going? (next priorities) | `docs/STATUS.md` (section "Next") + `specs/README.md` |
| How is it built & why? | `docs/ARCHITECTURE.md` + `docs/decisions/README.md` |

## Where the truth is

- Feature specs live in `specs/` (`001`–`006`, one file per feature). Test sheets live in `specs/tests-*.md`.
- **Conflict rule:** If docs, specs, or notes disagree with code, **stop and report both files** — do not guess. Treat the actual code as the newer source of truth until a human approves updating the spec/doc.
- Superseded history: `docs/archive/FRONTEND-NOTES.legacy.md` (read only for historical audit — never treat as truth). Conflict log: `docs/CONTEXT-AUDIT.md`.

## Where the code is

- `app/` — App Router pages (`(auth)`, `(dashboard)`, `workflow/editor`, `workflow/runs`, `setup`) and API routes (`app/api/auth/*`, `app/api/workflows/cron`, `app/api/workflows/execute`).
- `actions/` — Server Actions (`workflows/`, `credentials/`, `analytics/`).
- `lib/workflow/` — `executionPlan.ts`, `executeWorkflow.ts`, `browser.ts`, `urlGuard.ts`, `createFlowNode.ts`.
- `lib/workflow/task/` — 12 UI task definitions + `registry.tsx`.
- `lib/workflow/executor/` — 12 server-only executors + `registry.ts`.
- `lib/` — `auth.ts`, `encryption.ts`, `prisma.ts`, `log.ts`, `analytics/period.ts`.
- `prisma/` — `schema.prisma` (6 PostgreSQL / Neon models) + `migrations/`.
- `schema/` — Zod input schemas (`workflows.ts`, `credential.ts`).
- `types/` — Shared TS types (`task.ts`, `workflow.ts`, `executor.ts`, `appNode.ts`, `log.ts`, `analytics.ts`).
- `scripts/` — `integration-test.ts` (end-to-end keyless test against local fixture server `127.0.0.1:3456`).
- `evals/` — Evaluation suite (`cases.json`, `rubric.md`, `run_evals.ts`, `results/`).

## Rules & specialized docs (read only what the task needs)

- Workflow engine & registries: `.claude/rules/workflow-engine.md`
- Security, SSRF, secrets & auth: `.claude/rules/security-boundaries.md`
- Prisma & PostgreSQL (Neon) schema rules: `.claude/rules/database-and-migrations.md`
- Next.js / TypeScript conventions: `.claude/rules/code-conventions.md`
- Design system & UI tokens: `.claude/rules/design-system.md` (source: `docs/DESIGN.md`)
- Validation & eval requirements: `.claude/rules/testing-and-validation.md`
- Release cycle & format: `docs/RELEASE.md`
- Skills policy (slash-command only): `.claude/skills/skills.md`
- Agents: `.claude/agents/status-keeper.md`, `.claude/agents/spec-reviewer.md`, `.claude/agents/eval-runner.md`
- MCP template (read-only default): `.mcp.json`

## How we work (every task)

1. Read the named spec in `specs/` before changing any code.
2. If anything in the spec is unclear or conflicts with code, **ASK — do not guess**.
3. Plan first: give a short numbered plan (4–6 small tasks) and wait for `"go"`.
4. Work one small step at a time; report which checks/tests to run after each step.
5. Fix only what was asked; do not rewrite or "improve" working parts.
6. Never add features not in a spec — suggest them instead.

## Boundaries

- **Always:** enforce `userId` ownership in Server Actions; follow `.claude/rules/design-system.md` (`docs/DESIGN.md`) for UI changes; use invented test data only; run `npm run eval:code` after touching `extractDataWithAiExecutor.ts` or `executionPlan.ts`.
- **Ask first:** adding a new dependency or file; changing `prisma/schema.prisma` or `migrations/`; changing `lib/workflow/urlGuard.ts`, `lib/encryption.ts`, or `lib/auth.ts`.
- **Never:** read/commit `.env` or `.env.local` or hard-code secrets; edit database tables or reset migrations directly; put real personal data in `evals/cases.json`; re-introduce Stripe/billing/credits (`ADR-004`).

## Definition of Done & when you finish a step

A task is done only when relevant checks pass (`typecheck`, `lint`, `eval:code`, and `test:integration` when the engine/DB changed) and `docs/STATUS.md` reflects any change in feature status or known gaps.
After each step report: (1) what changed in 2–3 lines, (2) which acceptance criteria it covers, (3) which tests/evals to run.
For release notes, follow `docs/RELEASE.md` or invoke `/release-notes`.
