# Tests 005: Schedules and trigger API

Checks `specs/005-cron-scheduling-and-api.md`. No test of this sheet has a recorded run yet.

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 **nasty** | AC1 | Schedule `not a cron` | `Invalid cron expression` | | Not run |
| T02 | AC2 | Schedule `0 9 * * *` | Next run is 09:00 UTC, in the future | | Not run |
| T03 **nasty** | AC3 | Call both routes with no header, a wrong secret, and a shorter secret | 401 every time | | Not run |
| T04 | AC4 | `/execute` for a draft, then for an id that does not exist | 400, then 404 | | Not run |
| T05 | AC5 | `/execute` for a due workflow | `nextRunAt` moves to the next slot | | Not run |
