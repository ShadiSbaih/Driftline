# Tests 006: Dashboard

Checks `specs/006-analytics-dashboard.md`. T02 and T05 were run once on **2026-12-24** with made-up runs in memory.

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 | AC1 | A user with no runs opens the dashboard | Only the current month is offered | | Not run |
| T02 | AC2 | 2 good runs and 1 failed run on `2026-12-21` | That day shows `success: 2, failed: 1` | As expected | Pass |
| T03 | AC3 | Users A and B both have runs, user A opens the dashboard | Only the numbers of user A | | Not run |
| T04 | AC2 | One run that is still `RUNNING` | It counts as neither good nor failed | | Not run |
| T05 **nasty** | AC2 | One good run on `2026-12-31`, server clock in `Asia/Hebron` (UTC+2) | That day shows `success: 1` | The day is missing and the run is not counted. On a UTC server it is correct | **Fail** |
