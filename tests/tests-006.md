# Tests 006: Dashboard

Checks `specs/006-analytics-dashboard.md`. Last run: **2026-12-24**, command `npm run test:specs`. The tests call the real server code. The database is replaced by a store in memory.

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 | AC1 | A user with no runs opens the dashboard | Only the current month is offered | As expected | Pass |
| T02 | AC2 | 2 good runs and 1 failed run on `2026-12-21` | That day shows `success: 2, failed: 1` | As expected | Pass |
| T03 | AC3 | Users A and B both have runs, user A opens the dashboard | Only the numbers of user A | As expected | Pass |
| T04 | AC2 | One run that is still `RUNNING` | It counts as neither good nor failed | As expected | Pass |
| T05 **nasty** | AC4 | Runs at the first and last minute of December 2026 (UTC), one run just before and one just after. Server clock in UTC, `Asia/Hebron`, `America/Los_Angeles` and `Pacific/Kiritimati` | 31 days and 3 runs, every time | As expected. Before the fix of 2026-12-24, 3 of the 4 clocks gave wrong numbers | Pass |
