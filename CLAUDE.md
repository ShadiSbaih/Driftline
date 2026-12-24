# Driftline: front page of the project brain

Driftline is a free, visual builder for web-scraping workflows: drag steps, connect them, run them.

This file only points. Each fact lives in one place, so follow the link and do not copy it here.

@STATUS.md

## Rules

1. Read the spec in `specs/` before you change code. If the task has no spec, or is in "Out of scope", stop and say so.
2. Never break a decision in `docs/decisions/`. If I ask you to, stop, name the ADR and its reason, and ask me.
3. If two files disagree, or a file and the code disagree, stop and show me both. Do not guess.
4. Plan first: 4 to 6 small tasks, then wait for my "go". Fix only what I asked. Suggest extras, do not build them.
5. Ask me before you add a dependency or a file, or change `prisma/`, `lib/auth.ts`, `lib/encryption.ts` or `lib/workflow/urlGuard.ts`.
6. Never read or write `.env` or `.env.local`. Never put secrets or real personal data in any file.
7. Never reset the database, and never run `npm run test:integration` on a database with real data: it deletes every row.
8. A task is done when its checks pass (`.claude/rules/testing-and-validation.md`) and `STATUS.md` is true today. Then tell me: what changed, which ACs, which tests.

## Where to find things

| Question | File |
| --- | --- |
| Why do we build this? For whom? What does a word mean? | `docs/PRODUCT.md` |
| Why did we choose this? | `docs/decisions/README.md` (ADR-001 to ADR-006) |
| What must a feature do? | `specs/README.md` (specs 001 to 006) |
| Is it tested? | `tests/` (one sheet for each spec) |
| How is it built? How do I add a feature? | `docs/ARCHITECTURE.md` |
| Where are we now? What is next? | `STATUS.md` |
| Does this brain work? | `EVIDENCE.md`, `docs/DEMO.md` |
| How should the screens look? | `docs/DESIGN.md` |
| How do we release? | `docs/RELEASE.md` |
| How good is the AI step? | `evals/README.md`, `evals/rubric.md` |
| Old contradictions and old notes (history, not truth) | `docs/CONTEXT-AUDIT.md`, `docs/archive/` |

## Rules for one area

Read only the one you need: `.claude/rules/`
(`workflow-engine.md`, `security-boundaries.md`, `database-and-migrations.md`, `code-conventions.md`, `design-system.md`, `testing-and-validation.md`).

## Helpers

- Skills, started by name: `/add-workflow-task`, `/spec-review`, `/release-notes` (`.claude/skills/skills.md`).
- Agents: `status-keeper`, `spec-reviewer`, `eval-runner` (`.claude/agents/`).
- Hooks in `.claude/hooks/` protect secrets and old migrations, and ask me before a spec changes.
