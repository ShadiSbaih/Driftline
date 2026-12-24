# Tests 001: Sign-in and saved credentials

Checks `specs/001-auth-and-credentials.md`. Last run: **2026-12-24**, command `npm run test:specs`.

The automatic tests call the real code with made-up keys. The database is replaced by a store in memory, so T13 needs a real database.

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 | AC1 | Sign up: `Nadia Test`, `nadia@example.test`, `secret-6` | 200, bcrypt hash, cookie `HttpOnly`, `SameSite=lax`, 30 days | As expected | Pass |
| T02 | AC5 | The same sign-up again | 400, `An account with this email already exists`, still 1 account | As expected | Pass |
| T03 | AC7 | Sign in with password `wrong`, then with `nobody@example.test` | 401 both times, same message | As expected | Pass |
| T04 | AC2 | Save `OpenAI` = `made-up-key-123` | Saved text is different and decrypts to `made-up-key-123` | As expected | Pass |
| T05 | AC3 | Save `Second`, then list credentials | Only `id`, `name`, `createdAt` come back | As expected | Pass |
| T06 **nasty** | AC4 | `ENCRYPTION_KEY` missing, then `abc123`, then 64 times `z` | The exact message each time, nothing saved | As expected | Pass |
| T07 **nasty** | AC6 | Name empty, name of 31 characters, value empty, value of 501 characters | `Invalid form data` 4 times, nothing saved | As expected | Pass |
| T08 **nasty** | AC2 | Name `عربي 🔑`, value `مفتاح سري 🔑 '; DROP TABLE "Credential"; --` | The value comes back with no change | As expected | Pass |
| T09 **nasty** | AC6 | Email `not-an-email`, password `12345`, empty name | 400 `Invalid form data` 3 times, no account | As expected | Pass |
| T10 | AC8 | User B lists credentials, then deletes user A's `OpenAI` | Empty list, the delete fails, user A's credential stays | As expected | Pass |
| T11 | AC9 | List credentials with no cookie, then with `fake.token.value` | `Unauthenticated` both times | As expected | Pass |
| T12 | AC1 | Sign in with `NODE_ENV=production` | The cookie also has `Secure` | As expected | Pass |
| T13 | AC10 | Save `OpenAI` twice as the same user | The second save is refused | Needs a real database | Not run |
