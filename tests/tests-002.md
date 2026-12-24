# Tests 002: Workflow editor and plan

Checks `specs/002-workflow-editor-and-planning.md`. Last run: **2026-12-24**, commands `npm run eval:code` (T01, T02) and `npm run test:specs` (T03).

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 **nasty** | AC1 | Eval case `plan-02-missing-entry-point`: only a `PAGE_TO_HTML` node | Error `NO_ENTRY_POINT` | As expected | Pass |
| T02 **nasty** | AC2 | Eval case `plan-03-missing-required-input`: `LAUNCH_BROWSER` with no address | Error `INVALID_INPUTS` | As expected | Pass |
| T03 | AC3 | Nodes given in the wrong order: text, HTML, launch | Phases 1, 2, 3 are launch, HTML, text | As expected | Pass |
| T04 | AC3 | Remove one task from a registry, then run `npm run typecheck` | TypeScript reports an error, because both registry types need all 12 tasks | The types demand it, but the removal itself was not tried | Not run |
| T05 | AC5 | Publish a valid draft, publish a broken draft, then unpublish | `PUBLISHED` with a plan, `Workflow is not valid`, `DRAFT` with no plan | Needs a real database | Not run |
| T06 | AC4 | User B opens, updates and copies a workflow of user A | Refused every time | Needs a real database | Not run |
