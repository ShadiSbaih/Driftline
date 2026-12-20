# Release Cycle & Notes Guide

Guidance (not an executable skill). To generate notes in this format, run `/release-notes` (`.claude/skills/release-notes/SKILL.md`).

## Environments & release path

```text
Development (local, ALLOW_PRIVATE_URLS=true optional for fixtures)
   -> QA / Integration (npm run test:integration, eval:code, lint, typecheck)
   -> Staging (real config, ALLOW_PRIVATE_URLS off, smoke test live keys if any)
   -> Production / Self-hosted Release (low-traffic window, secrets in env only)
```

## Pre-release checklist

- `npm run typecheck` exits `0`
- `npm run lint` exits `0`
- `npm run eval:code` exits `0` (all deterministic dimensions passing)
- `npm run test:integration` passes against local fixture server
- `npm run build` exits `0`
- `docs/STATUS.md` updated (no unresolved contradictions)
- `ALLOW_PRIVATE_URLS` is **unset / false** in production

## Standard release notes format

```markdown
# Driftline - Release notes - [YYYY-MM-DD]

## Highlights
- [1-3 concise bullets]

## Spec status
| Spec | Title | AC status | Test sheet (passed / total / not run) |
| --- | --- | --- | --- |
| 001 | Auth & Credentials | ... | X / Y / Z |

## Evaluation summary
- Code grader (`eval:code`): [PASS/FAIL/not run]
- Live AI grader (`eval:ai`): [leaderboard summary or not run (no key)]

## Known gaps & unverified paths
- [Copy factual items from docs/STATUS.md]
```
