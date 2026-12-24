# ADR-002: The app must work without any API key

- **Date:** 2026-12-13 (written down 2026-12-21)
- **Status:** Accepted
- **Decided by:** Shadi (project owner)

## Context

Driftline can use three outside services: Clerk (sign-in), a remote browser such as BrightData or Browserless, and an AI provider. Each one needs an account and a key. A new user wants to try the app first.

## Decision

Every outside service is optional. When its key is missing, the app uses a free local replacement:

| Service | When the key is missing |
| --- | --- |
| Sign-in | Local accounts with a hashed password and a session cookie |
| Browser | Chromium on the same computer |
| AI extraction | A fixed sample answer (`mockExtractedData`) |

The names of the environment variables are in `docs/ARCHITECTURE.md`.

## Why

The first run must be easy and free. The same code still uses the real service when a key exists, so nothing has to be rewritten later.

## Options we rejected

| Option | Why we rejected it |
| --- | --- |
| Require Clerk, BrightData and OpenAI keys | Three accounts, and possible cost, before the first workflow. This breaks the North Star. |

## Consequences

- Automatic checks without keys cannot prove that the real services work. `STATUS.md` must say how each service was checked.
- Sign-in has two paths. Server code must always use `requireAuth()` or `getCurrentUserId()`, never Clerk directly.
