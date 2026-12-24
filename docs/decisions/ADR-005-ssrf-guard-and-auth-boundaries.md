# ADR-005: Block private addresses and protect secrets by default

- **Date:** 2026-12-21 (guard made stronger on 2026-12-24)
- **Status:** Accepted
- **Decided by:** Shadi (project owner)

## Context

A user can type any address into a workflow, and our server opens it. The app also stores other people's API keys, and two routes can start workflows from outside.

## Decision

1. The URL guard (`lib/workflow/urlGuard.ts`) checks every address before the browser or a webhook opens it. The exact rules are R4, R5 and R6 in `specs/003-workflow-execution-engine.md`.
2. Credentials are encrypted and never sent back. The exact rules are R6 and R7 in `specs/001-auth-and-credentials.md`.
3. The two trigger routes need a secret, compared in constant time. The exact rule is R4 in `specs/005-cron-scheduling-and-api.md`.
4. The session cookie follows R4 in `specs/001-auth-and-credentials.md`.

## Why

One bad address could let a workflow read private pages inside the network, or the secret keys of a cloud server. One leaked API key can cost real money. The damage is large and the checks are small, so they are on from the start.

## Options we rejected

| Option | Why we rejected it |
| --- | --- |
| Trust the user and check nothing | People copy workflows and addresses without reading them. One mistake is enough. |

## Consequences

- An outside scheduler must send `Authorization: Bearer <API_SECRET>`.
- Local test pages need `ALLOW_PRIVATE_URLS=true`, only on a developer's computer.
- **Known limit:** the guard checks the first address only. If a public page redirects to a private one, the guard does not check again.
- **Lesson of 2026-12-24:** the guard missed private addresses in unusual spellings, such as `[::ffff:127.0.0.1]` and `[fd00::1]`. Tests T04, T10 and T12 in `tests/tests-003.md` protect the fix. The first fix compared text and missed more spellings, so the guard now compares numbers.
