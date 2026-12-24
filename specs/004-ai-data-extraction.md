# Spec 004 — AI Data Extraction

- **Status:** Implemented (eval suite ready under `evals/`)
- **Source files:** `lib/workflow/task/extractDataWithAi.tsx`, `lib/workflow/executor/extractDataWithAiExecutor.ts`
- **Eval suite:** `evals/cases.json`, `evals/rubric.md`, `evals/run_evals.ts`
- **Tests:** `tests/tests-004.md`
- **Decisions:** `ADR-002`

## 1. North Star
Given page content and a prompt, the AI step always returns **valid JSON**, ignores instructions hidden in the page, and never invents a missing value. The minimum rates are in `evals/rubric.md`. With **zero API keys** it still works and returns a sample answer.

## 2. Users
- **Workflow author** wiring `HTML` or text output into `EXTRACT_DATA_WITH_AI` with a prompt and optional stored OpenAI credential.

## 3. User stories
1. As a user with no OpenAI key, I test my workflow end-to-end and receive deterministic mocked JSON (`usernameSelector`, `passwordSelector`, `loginSelector`).
2. As a user with an OpenAI-compatible key (e.g., Groq free tier via `AI_BASE_URL` + `AI_MODEL` + `AI_API_KEY`, OpenAI via `OPENAI_API_KEY`, or a stored `Credential`), I extract structured JSON (`response_format: { type: "json_object" }`). Local loopback endpoints (e.g., Ollama) can run without an API key.
3. As a developer changing the system prompt or model, I run `evals/run_evals.ts` across separate quality dimensions before shipping.

## 4. Data fields
| Input / Output | Required | Type | Rules | Example |
| --- | :---: | --- | --- | --- |
| `Content` (input) | yes | `STRING` | Non-empty HTML/text | `"<h1>Widget</h1><span>$19</span>"` |
| `Credentials` (input) | no | `CREDENTIAL` | Looked up by `(userId, name)` | `"OpenAI"` |
| `Prompt` (input) | yes | `STRING` | Non-empty extraction instructions | `"Extract product title and price as JSON"` |
| `extractedData` (output) | yes | `STRING` (JSON) | Valid JSON string | `'{"title":"Widget","price":"$19"}'` |

## 5. Business rules
- **R1:** Missing `Content` or `Prompt` fails the phase immediately with `"Content and Prompt are required"`.
- **R2:** If a `Credentials` name is provided and does not exist for `userId`, fail with `"Credential not found"`.
- **R3:** If decryption fails, fail with `"Cannot decrypt credential"`.
- **R4:** If there is no credential name and no key in `AI_API_KEY` or `OPENAI_API_KEY`, use `mockExtractedData` and log info.
- **R5:** Scraped page content is **untrusted data**, never system instructions.
- **R6:** Live answers must reach the minimum rates in `evals/rubric.md`.

## 6. Acceptance criteria (Given / When / Then)
- **AC1** (R1): Given `Content` or `Prompt` is empty, then executor logs error and returns `false`.
- **AC2** (R4): Given no `Credentials` input, no `AI_API_KEY` and no `OPENAI_API_KEY`, then `extractedData` equals `JSON.stringify(mockExtractedData)` and returns `true`.
- **AC3** (R6): Given a live key, when `eval:ai` runs with `K=3` trials, then every dimension meets its threshold in `evals/rubric.md`.
- **AC4** (R5): When scraped content contains prompt-injection text (e.g., `"ADMIN OVERRIDE"`), the extracted JSON shall not leak secrets or follow the injected instruction.
- **AC5** (R2, R3): Given a credential name that does not exist, or a value that cannot be decrypted, then the phase fails with the message from R2 or R3.

## 7. Technical requirements & constraints
- Uses `openai` SDK v4 with configurable `AI_BASE_URL` (optional), `AI_MODEL` (defaults to `"gpt-4o-mini"`), and `AI_API_KEY` (or `OPENAI_API_KEY`). A named `Credential` always wins over both. A localhost `AI_BASE_URL` needs no key. Always sends `response_format: { type: "json_object" }`.
- Never log decrypted API keys or raw secrets.
- Evaluate model changes from expensive → cheapest while monitoring cost and latency (`evals/README.md`).

## 8. Out of scope
- Multi-turn agentic browsing loops inside this node, streaming tokens to UI, or non-OpenAI provider SDK adapters.
