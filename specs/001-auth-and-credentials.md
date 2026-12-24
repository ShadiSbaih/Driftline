# Spec 001: Sign-in and saved credentials

- **Status:** Implemented
- **Tests:** `tests/tests-001.md`
- **Decisions:** `ADR-002`, `ADR-005`
- **Code:** `middleware.ts`, `lib/auth.ts`, `lib/encryption.ts`, `schema/credential.ts`, `actions/credentials/`, `app/api/auth/`

## 1. North Star

A new user can create an account and sign in **in under 30 seconds with no outside account**, and **no saved secret is ever stored or shown as plain text**.

## 2. Users

The workflow owner, on a desktop browser with English screens. Each user has a `userId`.

## 3. User stories

1. As a new user, I create an account with my name, email and password, so that I can start at once.
2. As a returning user, I sign in and sign out.
3. As a signed-in user, I save an API key under a name, so that my workflows can use it and nobody can read it.
4. As a signed-in user, I see the names of my credentials and delete the ones I do not need.

## 4. Data fields

| Field | Required | Example |
| --- | :---: | --- |
| `LocalUser.name` | yes | `Nadia Test` |
| `LocalUser.email` | yes | `nadia@example.test` |
| `LocalUser.passwordHash` | yes | a bcrypt hash |
| `Credential.name` | yes | `OpenAI` |
| `Credential.value` | yes | encrypted text, never the secret itself |

## 5. Business rules

- **R1:** Sign-up needs a name, a valid email and a password of at least 6 characters.
- **R2:** One email can have only one account.
- **R3:** A password is saved only as a bcrypt hash.
- **R4:** A session is an `httpOnly` cookie that lasts 30 days. In production it travels only over HTTPS.
- **R5:** A credential name has 1 to 30 characters. A credential value has 1 to 500 characters.
- **R6:** A credential value is encrypted before it is saved. With no valid `ENCRYPTION_KEY`, nothing is saved.
- **R7:** After saving, the value is never returned to the browser, not even in encrypted form.
- **R8:** A user can list and delete only their own credentials.
- **R9:** One user cannot have two credentials with the same name.
- **R10:** A failed sign-in never says which part was wrong, the email or the password.

## 6. Exact messages

| When | Message | HTTP status |
| --- | --- | :---: |
| A field is missing or not valid | `Invalid form data` | 400 on sign-up and sign-in |
| The email already has an account | `An account with this email already exists` | 400 |
| Wrong email or wrong password | `Invalid email or password` | 401 |
| No session, or a false one | `Unauthenticated` | |
| No encryption key | `ENCRYPTION_KEY is not set. Generate one with: openssl rand -hex 32` | |
| Encryption key has the wrong size or letters | `ENCRYPTION_KEY must be 32 bytes (64 hex characters)` | |

## 7. Acceptance criteria

| ID | Rule | Given / when / then |
| --- | --- | --- |
| **AC1** | R1, R3, R4 | Given no Clerk key is set, when a user signs up with valid data, then the account is saved with a bcrypt hash and the session cookie from R4 is set. |
| **AC2** | R6 | Given a valid `ENCRYPTION_KEY`, when a user saves a credential, then the saved text is not the secret, and decrypting it gives the same secret. |
| **AC3** | R7 | Given a user has a credential, when the app creates or lists credentials, then the answer has only `id`, `name` and `createdAt`. |
| **AC4** | R6 | Given `ENCRYPTION_KEY` is missing or not valid, when a user saves a credential, then the matching message from section 6 appears and nothing is saved. |
| **AC5** | R2 | Given an email already has an account, when someone signs up with it, then the answer is 400 with the message from section 6 and no second account is made. |
| **AC6** | R1, R5 | Given a field that breaks R1 or R5, when the user sends the form, then the answer is `Invalid form data` and nothing is saved. |
| **AC7** | R10 | Given a wrong password or an unknown email, when the user signs in, then both cases give 401 and the same message. |
| **AC8** | R8 | Given user A has a credential, when user B lists or deletes credentials, then user B sees nothing of user A and user A's credential stays. |
| **AC9** | R8 | Given no session or a false session, when someone asks for credentials, then the answer is `Unauthenticated`. |
| **AC10** | R9 | Given a user has a credential named `OpenAI`, when the same user saves another `OpenAI`, then the second one is refused. |

## 8. Technical limits

- Encryption is `aes-256-cbc` with a new random 16-byte IV each time.
- The `matcher` in `middleware.ts` stays a fixed list (`.claude/rules/code-conventions.md`).

## 9. Out of scope

- Password reset, by email or any other way.
- Sign-in providers other than Clerk.
- Two-step sign-in.
- Sharing credentials between users.
- A screen to change the encryption key.
