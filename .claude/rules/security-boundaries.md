# Rules — Security Boundaries & Secrets

One testable concern per rule. See `docs/decisions/ADR-005-ssrf-guard-and-auth-boundaries.md`.

1. **No secrets in repo files:** Never write API keys, tokens, passwords, `ENCRYPTION_KEY`, `JWT_SECRET`, or `API_SECRET` values into code, tests, `CLAUDE.md`, `rules/`, `specs/`, `docs/`, or `evals/`. Use `.env.local` (never committed) and `.env.example` (empty placeholders).
2. **Protected env files:** Agents must not read or modify `.env` or `.env.local`. Only `.env.example` may be inspected or updated.
3. **Encryption key discipline:** `ENCRYPTION_KEY` must remain server-only (never `NEXT_PUBLIC_*`) and 32 bytes (64 hex chars). Encrypt stored credentials strictly via `symmetricEncrypt` / `symmetricDecrypt` (`aes-256-cbc`).
4. **No credential leakage:** Never return `Credential.value` (plaintext or encrypted) from Server Actions, API routes, or execution logs. Both `getCredentials.ts` and `createCredential.ts` project `{ id, name, createdAt }` only.
5. **User ownership checks:** Every Prisma read/write/delete inside `actions/` must scope by the authenticated `userId` from `requireAuth()`.
6. **Constant-time API secret check:** Both `/api/workflows/execute` and `/api/workflows/cron` must validate `Bearer API_SECRET` using `crypto.timingSafeEqual` and catch length-mismatch errors.
7. **SSRF guard default-on:** `ALLOW_PRIVATE_URLS` must default off and never be enabled in production. `assertPublicUrl` blocks loopback, RFC1918, link-local (`169.254.0.0/16`), `::1`, `fe80:`, and non-`http(s)` schemes across browser and webhook executors.
8. **Secure local auth cookies:** `app/api/auth/register/route.ts` and `login/route.ts` set `httpOnly: true`, `sameSite: "lax"`, and `secure: process.env.NODE_ENV === "production"` on `driftlinetoken`.
