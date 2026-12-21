# Spec 001 — Auth & Encrypted Credentials

- **Status:** Implemented (hardening complete)
- **Source files:** `middleware.ts`, `lib/auth.ts`, `lib/encryption.ts`, `app/api/auth/{register,login,logout,me}/route.ts`, `actions/credentials/*.ts`, `schema/credential.ts`
- **Related ADR:** `ADR-002`, `ADR-005`

## 1. North Star

A user can register/sign in with zero external keys (or via Clerk when configured) in under 30 seconds, and store encrypted API credentials where **0% of credential values** are persisted in plaintext in PostgreSQL (Neon) or exposed by `getCredentials()`.

## 2. Users

- **Local user / owner** on desktop browser, English UI, identified by `userId` (`cuid` string in local mode or Clerk ID in Clerk mode).

## 3. User stories

1. As a new user (no Clerk keys), I register with name, email, and password (≥ 6 chars) and receive an `httpOnly` JWT session cookie valid for 30 days.
2. As a returning user, I sign in, verify my session (`/api/auth/me`), and sign out (`/api/auth/logout`).
3. As an authenticated user, I create, list (metadata only), and delete named encrypted credentials scoped to my `userId`.

## 4. Data fields

| Model / Field | Required | Type | Rules | Example |
| --- | :---: | --- | --- | --- |
| `LocalUser.name` | yes | `String` | `min(1)` | `"Nadia Test"` |
| `LocalUser.email` | yes | `String` | unique, valid email | `"nadia@example.test"` |
| `LocalUser.passwordHash` | yes | `String` | bcrypt cost 10 | `"$2a$10$..."` |
| `Credential.userId` | yes | `String` | composite unique with `name` | `"cm123..."` |
| `Credential.name` | yes | `String` | `min(1).max(30)` | `"OpenAI"` |
| `Credential.value` | yes | `String` | `min(1).max(500)` before encryption; stored as `ivHex:cipherHex` | `"a1b2...:9f8e..."` |

## 5. Business rules

- Duplicate email registration is rejected (`400`).
- Duplicate `(userId, name)` credential creation is rejected by PostgreSQL uniqueness.
- Only the owning `userId` can list or delete their credentials.
- Stored credentials never expire automatically and are never shown in plaintext after saving.

## 6. Acceptance criteria (Given / When / Then)

- **AC-01:** Given `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is unset, when a user submits valid credentials to `POST /api/auth/register`, then `LocalUser` is stored with a bcrypt hash and `driftlinetoken` cookie is set (`httpOnly`, `sameSite=lax`, 30d).
- **AC-02:** When `createCredential` runs with a valid `ENCRYPTION_KEY`, then `Credential.value` stored in PostgreSQL differs from plaintext and decrypts back identically via `symmetricDecrypt`.
- **AC-03:** When `getCredentials()` runs, then it returns `{ id, name, createdAt }` only (no `value` field).
- **AC-04 (EARS):** If `ENCRYPTION_KEY` is missing or not 64 hex chars (32 bytes), then the system shall throw an explicit configuration error instead of storing plaintext.

## 7. Technical requirements & constraints

- `aes-256-cbc` with random 16-byte IV per encryption call (`lib/encryption.ts`).
- `middleware.ts` matcher must stay a static literal array.
- **Hardening applied (2026-12-21):**
  - `app/api/auth/register/route.ts` and `login/route.ts` set `secure: process.env.NODE_ENV === "production"` on `driftlinetoken`.
  - `actions/credentials/createCredential.ts` projects `{ id, name, createdAt }` only (matches `getCredentials.ts`).

## 8. Out of scope

- Password reset emails, OAuth providers beyond Clerk, MFA/2FA, team credential sharing, or key rotation UI.
