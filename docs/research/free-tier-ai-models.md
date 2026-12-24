# Free-Tier LLM API Replacements for Driftline (`gpt-4o-mini`)

> **Research date:** 2026-12-21  
> **Scope:** Primary-source documentation audit of free-tier and local OpenAI-compatible LLM options for Driftline's `EXTRACT_DATA_WITH_AI` node. No application code or `README.md` was modified.

> **History, not truth:** this shows the code before `AI_BASE_URL` and `AI_MODEL` were added. For today, see `docs/ARCHITECTURE.md`.

## Clarification: Driftline Uses `gpt-4o-mini`, Not `gpt-4o`

Driftline does **not** call `gpt-4o`. In [`lib/workflow/executor/extractDataWithAiExecutor.ts`](../../lib/workflow/executor/extractDataWithAiExecutor.ts) (lines 60–71), it uses the existing `openai` Node SDK (`^4.73.0`, see [`package.json`](../../package.json)) to call:

```ts
const openai = new OpenAI({ apiKey });
const response = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [
    {
      role: "system",
      content:
        "You are a web scraping assistant. Extract the requested data from the provided content and respond with valid JSON only.",
    },
    { role: "user", content: `Prompt: ${prompt}\n\nContent:\n${content}` },
  ],
  response_format: { type: "json_object" },
});
```

Because it already uses the standard `openai` v4 SDK Chat Completions interface, swapping to another OpenAI-compatible provider only requires configuring **`baseURL`**, **`model`**, and **`apiKey`** — **no extra SDK or dependency is needed**.

---

## Comparison Table (Verified Against Official Primary Docs)

| Provider | Recommended Free Model | Free Limits | OpenAI SDK Drop-in (`baseURL`) | JSON Mode (`response_format`) | Privacy / Free-Tier Caveats | Official Source URL |
| --- | --- | --- | --- | --- | --- | --- |
| **Google Gemini API (AI Studio)** | `gemini-3.8-flash` (highest-intelligence Flash), `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-2.5-flash-lite`, or `gemma-4` (all marked free tier in pricing docs) | Dynamic per project (RPM, TPM, RPD — resets midnight PT). **Check live quotas in AI Studio**; docs do not publish a single static table for all text models. | Yes — `https://generativelanguage.googleapis.com/v1beta/openai/` | Yes — OpenAI structured output (`response_format`) supported via compatibility layer (`chat.completions.parse` / Zod documented; verify `json_object` per chosen model before production use). | **Critical:** Under Unpaid Services terms, submitted content and responses **are used to improve Google products and ML models** and may be read by **human reviewers**. Do not send private/sensitive scraped pages or credentials on the free tier. | [OpenAI compat](https://aistudio.google.com/docs/openai) · [Pricing](https://aistudio.google.com/docs/pricing) · [Rate limits](https://aistudio.google.com/docs/rate-limits) · [Terms](https://aistudio.google.com/docs/terms) |
| **Groq API** | `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, or `qwen/qwen3.8-27b` (`llama-3.3-70b-versatile` & `llama-3.1-8b-instant` are Enterprise-only on current Production table) | **Free Plan:** `10 RPM`, `100 RPD`, `8K TPM`, `200K TPD` for all three models above (per organization). Check console for account-specific overrides. | Yes — `https://api.groq.com/openai/v1` | Yes — supports both `json_object` (valid JSON syntax, no schema enforcement) and `json_schema` (strict supported on `gpt-oss-20b`, `gpt-oss-120b`, `qwen3.8-27b`). No streaming/tools with Structured Outputs. | **Tight `8K TPM` ceiling** can choke on raw uncleaned HTML — strip/chunk HTML first. Does not retain inference data by default; may log up to 30 days for reliability/abuse monitoring unless **Zero Data Retention (ZDR)** is enabled in Data Controls. Returns `400` on `logprobs`, `logit_bias`, `top_logprobs`, `messages[].name`, or `n != 1`; `temperature: 0` becomes `1e-8`. | [OpenAI compat](https://console.groq.com/docs/openai) · [Rate limits](https://console.groq.com/docs/rate-limits) · [Models](https://console.groq.com/docs/models) · [Structured outputs](https://console.groq.com/docs/structured-outputs) · [Your data](https://console.groq.com/docs/your-data) |
| **OpenRouter** | `openrouter/free` (auto-router) or explicit `:free` model IDs (catalog changes frequently) | **`20 RPM`**; **`50 RPD`** (`< 10` all-time credits purchased) or **`1,000 RPD`** (`>= 10` credits purchased; note docs mention tier threshold starts 1 credit below, currently `9` credits). Check `GET /api/v1/key`. | Yes — `https://openrouter.ai/api/v1` | **Caveat:** `response_format: { type: "json_object" }` is documented in API Parameters, and `json_schema` is supported **per endpoint**, not universally across every model/provider. `openrouter/free` filters for requested features (incl. structured outputs). | OpenRouter does not store prompts by default (except opt-in logging, CSAM screening, or Safety Retention endpoints). **Third-party free providers vary**: separate account privacy settings control routing to providers that may train on prompts (restricting may shrink the free pool). Free models are shared and can be throttled or removed without notice. | [Limits](https://openrouter.ai/docs/api_reference/limits) · [Free router](https://openrouter.ai/docs/guides/routing/routers/free-router) · [Structured outputs](https://openrouter.ai/docs/guides/features/structured-outputs) · [Parameters](https://openrouter.ai/docs/api_reference/parameters) · [Data collection](https://openrouter.ai/docs/guides/privacy/data-collection) · [Provider logging](https://openrouter.ai/docs/guides/privacy/provider-logging) |
| **Cloudflare Workers AI** | `@cf/meta/llama-3.1-8b-instruct` (or other free-eligible `@cf/*` models — excludes paid-only `@cf/moonshotai/*`, `@cf/zai-org/*`, `@cf/deepseek-ai/*`, `@cf/thinkingmachines/inkling-2-small`) | **`10,000 Neurons/day`** free (shared account-wide, resets `00:00 UTC`; fails with error when exceeded). Exact tokens per Neuron depend on the model. | Yes — `https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/v1` | Yes — JSON Mode supports both `json_object` and `json_schema` (model-dependent). | Strong privacy: **zero data retention** and **no training** on Customer Content for standard stateless inference (unless using storage/AI Gateway logging/batch). Smaller 8B models are less resilient than larger models on messy HTML and prompt injection. | [Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [OpenAI compat](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/) · [JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/) · [Data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/) |
| **Cerebras Inference** | `gpt-oss-120b`, `qwen-3.8-27b`, or `inkling-2-small` | **Not perpetual free — `$5` Free Trial credits.** Trial limits: `gpt-oss-120b` (`5 RPM`, `30K` uncached / `90K` total TPM, `1M TPD`); `qwen-3.8-27b` (`300 RPM`, `150K` uncached / `750K` total TPM, no hourly/daily cap); `inkling-2-small` (`15 RPM`, `30K` uncached / `150K` total TPM, `1M TPD`). | Yes — `https://api.cerebras.ai/v1` | Yes — `json_object` and `json_schema` (with `strict: true` supported on `gpt-oss-120b`, `qwen-3.8-27b`, `inkling-2-small`). `reasoning_format: "raw"` is incompatible with JSON modes. | Free access expires once the `$5` trial credit is spent. Dual-bucket (uncached + total) token reservation counts prompt + expected output (`max_completion_tokens`). Check Cloud Console → Limits for live organization quotas. | [OpenAI compat](https://inference-docs.cerebras.ai/resources/openai) · [Rate limits](https://inference-docs.cerebras.ai/support/rate-limits) · [Structured outputs](https://inference-docs.cerebras.ai/capabilities/structured-outputs) |
| **Mistral API** | *Not eligible for free API* | Free mode covers **Vibe & Studio only** — **no free API usage**. API calls return **HTTP `402` (code `2314`)** until prepaid pay-as-you-go credits or Pro/Team are enabled. | N/A for free tier | Yes (paid API supports JSON mode / structured output). | Do not rely on Mistral for a zero-cost API backend unless purchasing prepaid credits or a paid plan. | [Usage limits](https://docs.mistral.ai/admin/billing-usage/usage-limits) · [Structured output](https://docs.mistral.ai/inference/conversations/structured-output) |
| **GitHub Models** | *Retired — unavailable* | **Fully retired on July 30, 2026.** Playground, catalog, inference API, and BYOK are shut down. | No | No | GitHub points users to Azure AI Foundry (separate service, paid/cloud-billed) or GitHub Copilot. | [GitHub Models Docs](https://docs.github.com/en/github-models) |
| **Ollama (Local)** | `gpt-oss:20b`, `llama3.1`, or other local 8B–14B+ instruct models | **Unlimited / no API quotas** (bound only by local CPU/GPU/RAM). | Yes — `http://localhost:11434/v1/` (any placeholder `apiKey`, e.g. `"ollama"`). | Yes **locally** — JSON mode & `response_format` supported on local server. **Caveat:** Ollama *Cloud* currently does **not** support structured outputs. | **Best privacy:** zero data leaves your machine. Trade-off: requires local GPU/RAM (and KV cache memory grows with large HTML contexts). Smaller quantized local models (≤8B) are weaker against complex HTML and prompt injection than large cloud models. | [OpenAI compat](https://docs.ollama.com/api/openai-compatibility) · [Structured outputs](https://docs.ollama.com/capabilities/structured-outputs) · [GPU support](https://docs.ollama.com/gpu) |

---

## Top 3 Practical Recommendations for Driftline

1. **Best Overall Zero-Cost Cloud Drop-In (Best Privacy + Accuracy): Groq (`openai/gpt-oss-120b` or `qwen/qwen3.8-27b`)**
   - Perpetual free tier with **explicit published quotas** (`10 RPM`, `100 RPD`, `8K TPM`, `200K TPD`), strong model sizes (`gpt-oss-120b` for complex HTML/injection resistance; `gpt-oss-20b` for faster extraction), full OpenAI SDK compatibility, both `json_object` and strict `json_schema` support, and **no default data retention** (plus optional ZDR toggle in Data Controls).
   - *Watch-out:* Because `8K TPM` is tight, pre-strip boilerplate tags/scripts (or pass Cheerio-extracted HTML sections rather than full raw pages) before calling the AI node.

2. **Best for Larger HTML Contexts (Non-Sensitive Pages Only): Google Gemini API (`gemini-3.8-flash` or `gemini-3.5-flash-lite`)**
   - Strong extraction accuracy and generous Flash/Flash-Lite free-tier model availability with OpenAI compatibility (`https://generativelanguage.googleapis.com/v1beta/openai/`) and structured output support.
   - *Watch-out:* **Free-tier data IS used to improve Google products and reviewed by humans.** Only use this for public, non-sensitive scraped HTML — never authenticated pages, PII, or secrets. Also check live RPM/TPM/RPD in AI Studio before relying on it for automated cron workflows.

3. **Best Private / Offline / Zero-Quota Option: Ollama Local (`gpt-oss:20b` or `llama3.1` at `http://localhost:11434/v1/`)**
   - Zero rate limits, zero API cost, zero external data exposure — ideal for Driftline's personal, local-first positioning (and testing `EXTRACT_DATA_WITH_AI` offline with real model calls instead of `mockExtractedData`).
   - *Watch-out:* Needs capable local RAM/VRAM (especially for large HTML KV cache), and do **not** point structured-output workloads at Ollama *Cloud* (structured outputs are local-only per official docs).

*(Honorable mention: **Cloudflare Workers AI** is the best low-volume, zero-data-retention cloud backup at `10,000 Neurons/day` free, if you already have a Cloudflare account ID and keep requests compact. **OpenRouter** is useful for trying rotating `:free` models via `openrouter/free`, though endpoint reliability and per-provider JSON/privacy behavior vary.)*

---

## Minimal Drop-In Snippet for `extractDataWithAiExecutor.ts`

> **Do not apply directly without following repo workflow** (`CLAUDE.md` requires running `npm run eval:code` after editing `extractDataWithAiExecutor.ts`, and preserving the keyless `mockExtractedData` fallback per `ADR-002`).

Below is the smallest change to support `AI_BASE_URL`, `AI_MODEL`, and `AI_API_KEY` while remaining 100% backward-compatible with `OPENAI_API_KEY`, encrypted per-user credentials, and the keyless mock fallback:

```ts
// Inside ExtractDataWithAiExecutor (replacing lines 38–64 of extractDataWithAiExecutor.ts)
const baseURL = process.env.AI_BASE_URL || undefined;
const model = process.env.AI_MODEL || "gpt-4o-mini";

let apiKey = process.env.AI_API_KEY ?? process.env.OPENAI_API_KEY ?? null;
if (credentialName) {
  const credential = await prisma.credential.findUnique({
    where: { userId_name: { userId: environment.userId, name: credentialName } },
  });
  if (!credential) {
    environment.log.error("Credential not found");
    return false;
  }
  try {
    apiKey = symmetricDecrypt(credential.value);
  } catch {
    environment.log.error("Cannot decrypt credential");
    return false;
  }
}

// Local OpenAI-compatible servers (e.g. Ollama) ignore apiKey, so allow
// keyless execution only when AI_BASE_URL is explicitly configured for localhost.
const isLocalBaseUrl =
  !!baseURL && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(baseURL);

if (!apiKey && !isLocalBaseUrl) {
  // Keyless fallback — preserve ADR-002 mocked extraction.
  environment.log.info("No AI API key available, using mocked extraction");
  environment.setOutput("extractedData", JSON.stringify(mockExtractedData));
  return true;
}

const openai = new OpenAI({
  apiKey: apiKey || "ollama",
  ...(baseURL ? { baseURL } : {}),
});
const response = await openai.chat.completions.create({
  model,
  messages: [
    {
      role: "system",
      content:
        "You are a web scraping assistant. Extract the requested data from the provided content and respond with valid JSON only.",
    },
    { role: "user", content: `Prompt: ${prompt}\n\nContent:\n${content}` },
  ],
  response_format: { type: "json_object" },
});
```

Example `.env.local` values (never commit `.env.local`):

```dotenv
# Option 1: Groq (free tier)
AI_BASE_URL="https://api.groq.com/openai/v1"
AI_MODEL="openai/gpt-oss-120b"
AI_API_KEY="gsk_..."

# Option 2: Google Gemini AI Studio (free tier — public data only)
AI_BASE_URL="https://generativelanguage.googleapis.com/v1beta/openai/"
AI_MODEL="gemini-3.5-flash-lite"
AI_API_KEY="AIza..."

# Option 3: Ollama (local, private)
AI_BASE_URL="http://localhost:11434/v1/"
AI_MODEL="gpt-oss:20b"
# AI_API_KEY optional for localhost
```

---

## Dynamic Quotas — Always Verify in Live Provider Consoles

Provider free tiers, model rosters, and rate limits change frequently (as shown by GitHub Models' July 2026 retirement, Mistral removing free API calls, and Cerebras switching to trial credits). Before deploying a scheduled workflow, check your live account limits here:

- **Google AI Studio:** https://aistudio.google.com/rate-limit (dynamic per-project RPM/TPM/RPD)
- **Groq Console:** https://console.groq.com/settings/limits (org-level RPM/RPD/TPM/TPD & ZDR in Data Controls)
- **OpenRouter:** `GET https://openrouter.ai/api/v1/key` (`free_model_daily_requests` field) & account Privacy Settings
- **Cloudflare Workers AI:** Cloudflare Dashboard → Workers AI (daily `10,000` Neuron balance, resets `00:00 UTC`)
- **Cerebras Cloud Console:** Cloud Console → Limits (live trial credit balance and per-model RPM/TPM/TPH/TPD)
