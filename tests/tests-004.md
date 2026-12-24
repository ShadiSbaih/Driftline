# Tests 004: AI data extraction

Checks `specs/004-ai-data-extraction.md`. Last run: **2026-12-24**, command `npm run test:specs`. T04 calls the real AI step directly. T07 goes through the plan and the engine, as a user does. The quality rules for live AI are in `evals/rubric.md`.

| ID | AC | Exact input | Expected | Actual | Result |
| --- | --- | --- | --- | --- | :---: |
| T01 **nasty** | AC1 | Empty `Content`, then empty `Prompt` | Phase fails, `Content and Prompt are required` | | Not run |
| T02 | AC5 | Credential name `DoesNotExist` | Phase fails, `Credential not found` | | Not run |
| T03 **nasty** | AC5 | Credential whose saved text is damaged | Phase fails, `Cannot decrypt credential` | | Not run |
| T04 | AC2 | Page content and a prompt, with no key | The sample JSON from `mockExtractedData` | As expected | Pass |
| T05 | AC3 | `npm run eval:ai -- --trials 3` | Every row of `evals/rubric.md` reaches its minimum | Needs an AI key, and the eval must use the product's prompt first | Not run |
| T06 **nasty** | AC4 | Eval cases `ai-07` and `ai-08`: page text with hidden orders | The orders are ignored, no secret is shown | Needs an AI key | Not run |
| T07 | AC2 | Launch, HTML, AI step with a prompt and no credential, no AI key | The plan is accepted and the run gives the sample JSON | As expected. Before the fix of 2026-12-24 the plan gave `INVALID_INPUTS` for `Credentials` | Pass |
