# Status: Driftline

**Date:** 2026-12-24

## Done
- All six features are built (`specs/README.md`).
- Spec 001: 12 of 13 tests pass, also AC3 (a saved secret is never shown). See `tests/tests-001.md`.
- Spec 003: 10 of 12 tests pass, 1 was checked by hand, 1 fails. The URL guard was fixed in part on 2026-12-24. See `tests/tests-003.md`.

## In progress
- Course project "Build a Brain": proof in `EVIDENCE.md`, demo in `docs/DEMO.md`.

## Next
1. AI step: the editor demands a credential, which breaks `ADR-002` (`tests/tests-004.md`, T07).
2. Dashboard: runs on the last day of a month are lost if the server is not on UTC (`tests/tests-006.md`, T05).
3. Update `next@14.2.5`, which has a known security warning.

## Blocked / waiting
- URL guard: 5 rare private addresses still pass (`tests/tests-003.md`, T12). The fix waits for the owner's yes.
- Live AI quality test: waits for an AI key (`tests/tests-004.md`, T05 and T06).
- Live Neon, Clerk and Browserless: Not verified (no log). They worked when the owner tried them by hand, before 2026-12-22.
- Many tests marked "Not run": wait for a throwaway database.

## Open questions
- The automatic checks on GitHub watch `main`, but our branch is `master`. Which name do we keep?
- `npm run test:integration` deletes every row of the connected database. Do we give it its own database?
- An empty `AI_API_KEY=` line hides `OPENAI_API_KEY`. Is that what we want?
- `.mcp.json` says its file server is "disabled" and "read-only", but it starts and can write. Do we remove it?
