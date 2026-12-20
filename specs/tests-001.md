# Test Sheet 001 — Auth & Encrypted Credentials

Paired with `specs/001-auth-and-credentials.md`. Mark `[x]` only after running verification.

- [ ] **T-001-1 (AC-01):** `POST /api/auth/register` creates `LocalUser` with bcrypt hash (not plaintext) and sets `driftlinetoken` cookie (`httpOnly`, `sameSite=lax`).
- [ ] **T-001-2 (AC-01):** Duplicate email registration returns HTTP `400`.
- [ ] **T-001-3 (AC-01):** Invalid login password returns HTTP `401`.
- [ ] **T-001-4 (AC-02):** `symmetricEncrypt` / `symmetricDecrypt` round-trip succeeds and ciphertext ≠ plaintext (covered in `scripts/integration-test.ts`).
- [ ] **T-001-5 (AC-03):** `getCredentials()` omits `value` from returned objects.
- [ ] **T-001-6 (AC-04):** Missing or short `ENCRYPTION_KEY` throws explicit error.
- [x] **T-001-7 (Hardening):** Local auth cookies set `secure: process.env.NODE_ENV === "production"` in `register/route.ts` and `login/route.ts`; `createCredential.ts` excludes `value`.
- [ ] **T-001-8 (Unverified):** Live Clerk sign-in/sign-up (no keys).
