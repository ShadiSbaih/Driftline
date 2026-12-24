# Tests 003: Running a workflow

Checks `specs/003-workflow-execution-engine.md`. Last run: **2026-12-24**, command `npm run test:specs`. T12 was run by hand, because its fix waits for the owner.

The automatic tests use the real engine, a real Chrome window with no screen, and a local test page. The database is replaced by a store in memory.

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 | AC1 | Page `<h1>Quotes to Scrape</h1>`, selector `h1` | Run `COMPLETED`, text `Quotes to Scrape`, 3 logs or more | `COMPLETED`, same text, 4 logs | Pass |
| T02 | AC3 | Look at the browser after T01 | 1 opened, 0 still open | 1 opened, 0 still open | Pass |
| T03 | AC2 | `localhost`, `127.0.0.1`, `10.0.0.1`, `172.16.0.1`, `192.168.1.1`, `169.254.169.254` | All blocked | All blocked | Pass |
| T04 **nasty** | AC2 | `[::1]`, `[fe80::1]`, `[::ffff:127.0.0.1]`, `[::ffff:a9fe:a9fe]`, `0.0.0.0`, `2130706433` | All blocked | All blocked. Before the fix of 2026-12-24, 3 of them passed the guard | Pass |
| T05 **nasty** | AC7 | Empty text, `not a url`, `file:///etc/passwd`, `javascript:alert(1)`, `ftp://example.test/` | All refused | All refused | Pass |
| T06 | AC2 | `93.184.216.34`, `[2606:4700:4700::1111]` | Both allowed | Both allowed | Pass |
| T07 | AC6 | Webhook to `http://169.254.169.254/` | Phase fails, 0 requests, `Private URL blocked: http://169.254.169.254/` | As expected | Pass |
| T08 | AC5 | Phase 3 uses selector `#does-not-exist` | `COMPLETED, COMPLETED, FAILED, PENDING`, run `FAILED`, log `Element not found`, browser closed | As expected | Pass |
| T09 | AC4 | Run 2 starts while run 1 is still working | The workflow keeps the status of run 2 | As expected | Pass |
| T10 **nasty** | AC2 | `[fd00::1]`, `[fc00::1]`, `[::]` | All blocked | All blocked. Added on 2026-12-24 after this test failed | Pass |
| T12 **nasty** | AC2 | `[::127.0.0.1]`, `[::a9fe:a9fe]`, `[fe90::1]`, `[64:ff9b::7f00:1]`, `100.64.0.1` | All blocked | All 5 pass the guard. Found by the second brain review. `[::127.0.0.1]` could not be reached from our computer, the others were not tried | **Fail** |
| T11 | AC1 | A run on Neon with a remote Browserless browser | Run `COMPLETED` | Worked when the owner tried it by hand, before 2026-12-22. No log was kept | Manual |
