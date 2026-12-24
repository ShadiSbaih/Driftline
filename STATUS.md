# Status: Driftline

**Date:** 2026-12-24

## Done
- All six features are built (`specs/README.md`).
- Spec 001: 12 of 13 tests pass, also AC3 (a saved secret is never shown). See `tests/tests-001.md`.
- Spec 003: 11 of 12 tests pass, 1 was checked by hand. The URL guard was fixed on 2026-12-24. See `tests/tests-003.md`.
- Spec 004: the AI step now runs with no credential, as `ADR-002` says (fixed on 2026-12-24). See `tests/tests-004.md`.
- Spec 006: 5 of 5 tests pass. The dashboard now counts days in UTC on every server (fixed on 2026-12-24). See `tests/tests-006.md`.

## In progress
- Course project "Build a Brain": proof in `EVIDENCE.md`, demo in `docs/DEMO.md`.

## Next
1. Update `next@14.2.5`, which has a known security warning.

## Blocked / waiting
- Live AI quality test: waits for an AI key (`tests/tests-004.md`, T05 and T06).
- Live Neon, Clerk and Browserless: Not verified (no log). They worked when the owner tried them by hand, before 2026-12-22.
- Many tests marked "Not run": wait for a throwaway database.

## Open questions
- The automatic checks on GitHub watch `main`, but our branch is `master`. Which name do we keep?
- `npm run test:integration` deletes every row of the connected database. Do we give it its own database?
- An empty `AI_API_KEY=` line hides `OPENAI_API_KEY`. Is that what we want?
- `.mcp.json` says its file server is "disabled" and "read-only", but it starts and can write. Do we remove it?
