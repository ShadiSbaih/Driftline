---
name: release-notes
description: Generate standardized Driftline release notes by reading specs/, specs/tests-*.md, and docs/STATUS.md in the format defined by docs/RELEASE.md. Invoke explicitly with /release-notes.
---

# Skill: `/release-notes`

Guidance lives in `docs/RELEASE.md`; this skill is the repeatable generator.

## Input (Parameters)

- `date`: ISO date `YYYY-MM-DD` (defaults to today)
- `version`: optional tag/label (e.g. `v0.1.0-brain-os`)

## Logic (Execution Steps)

1. Read `docs/RELEASE.md` to confirm the exact output template.
2. Read every `specs/0*.md` file and note which Acceptance Criteria are marked `PASS` vs `PENDING` vs `GAP`.
3. Read every `specs/tests-0*.md` file and count `passed / total` (never invent counts — report `not run` when unexecuted).
4. Read `docs/STATUS.md` for known gaps and unverified paths (e.g., live Clerk/BrightData/OpenAI).
5. Format the release notes using the template in `docs/RELEASE.md`.

## Output

Markdown document matching:
- Title: `Driftline - Release notes - [YYYY-MM-DD]`
- Highlights & completed specs
- Test sheet counts (`passed / total / not run`) per spec
- Eval summary (from `evals/results/leaderboard.csv` if present, else `not run`)
- Known gaps & unverified paths

## Validators

### General Validator
- Zero invented test counts or fabricated pass claims.
- Every unverified live-key path explicitly disclosed.

### Technical Validator
- Counts match actual `specs/tests-*.md` checkbox tallies.
- Every mentioned file path exists in the repo.
