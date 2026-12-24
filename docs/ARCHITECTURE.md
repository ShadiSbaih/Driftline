# Architecture — Driftline

Human-owned system design reference. Do not let an agent restructure layers or storage without an approved ADR.

## System overview

```mermaid
flowchart LR
    UI["Next.js 14 App Router UI<br/>(React Flow + shadcn/ui + Tailwind)"]
    MW["middleware.ts<br/>(Clerk when configured, else passthrough)"]
    SA["Server Actions<br/>actions/{workflows,credentials,analytics}/*"]
    API["API Routes<br/>/api/auth/* | /api/workflows/{cron,execute}"]
    ENG["Workflow Engine<br/>executionPlan.ts -> executeWorkflow.ts"]
    REG["12 Tasks / 12 Executors<br/>TaskRegistry <-> ExecutorRegistry"]
    DB[("PostgreSQL (Neon) via Prisma 5.22<br/>6 models")]
    EXT["External / Local Runtime<br/>Puppeteer / Browserless / Proxy<br/>OpenAI-compatible AI (or mock)<br/>Webhook POST"]

    UI --> MW --> SA
    UI --> API
    SA --> DB
    SA --> ENG
    API --> DB
    API --> ENG
    ENG --> REG --> EXT
    ENG --> DB
```

## Layers & responsibilities

| Layer | Path | Responsibility |
| --- | --- | --- |
| Routing / Auth gate | `middleware.ts`, `lib/auth.ts` | Static matcher; Clerk `auth().protect()` when `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set, otherwise local bcrypt + JWT cookie (`driftlinetoken`, 30d). |
| Presentation | `app/`, `components/` | `(auth)`, `(dashboard)` (`Home`, `Workflows`, `Credentials`), `workflow/editor/[workflowId]`, `workflow/runs/[workflowId]/[executionId]`, `setup`. |
| Input validation | `schema/workflows.ts`, `schema/credential.ts` | Zod schemas shared by forms and Server Actions. |
| Server mutations/queries | `actions/` | Auth-scoped CRUD, publishing, cron scheduling, analytics aggregation, credential creation/listing/deletion. |
| Workflow planner | `lib/workflow/executionPlan.ts` | Pure DAG planner (`flowToExecutionPlan`) producing sequential phase numbers and validating required/connected inputs. |
| Execution engine | `lib/workflow/executeWorkflow.ts` | Loads execution definition, loops phases sequentially (`ADR-003`), persists inputs/outputs/logs, updates `Workflow.lastRun*` with race-condition guard, closes browser. |
| Tasks & Executors | `lib/workflow/task/*`, `lib/workflow/executor/*` | 12 task definitions split from 12 `server-only` executors to keep Puppeteer, Prisma, and crypto out of client bundles. |
| Browser & SSRF guard | `lib/workflow/browser.ts`, `lib/workflow/urlGuard.ts` | Connects to BrightData Scraping Browser if configured, else local Chromium. `assertPublicUrl` blocks private/loopback/link-local targets unless `ALLOW_PRIVATE_URLS=true`. |
| Cryptography | `lib/encryption.ts` | `aes-256-cbc` with random 16-byte IV (`ivHex:cipherHex`), key from `ENCRYPTION_KEY` (32-byte hex). |
| Evaluation harness | `evals/` | Deterministic code grader (always on) + optional live AI grader & human calibration sample export. |

## Database schema (PostgreSQL / Neon — `prisma/schema.prisma`)

6 models; no Prisma `enum` blocks (`ADR-006`):

| Model | Purpose | Key constraints |
| --- | --- | --- |
| `Workflow` | Saved flow definition, published `executionPlan`, cron schedule, and redundant `lastRun*` cache | `@@unique([name, userId])`, `status` (`"DRAFT"` / `"PUBLISHED"`) |
| `WorkflowExecution` | Single run record with snapshot `definition` | FK → `Workflow` (`Cascade`), `trigger` (`"MANUAL"` / `"CRON"`), `status` |
| `ExecutionPhase` | Per-node execution step (`number`, JSON `inputs`/`outputs`) | FK → `WorkflowExecution` (`Cascade`) |
| `ExecutionLog` | Timestamped log lines (`info` / `error`) | FK → `ExecutionPhase` (`Cascade`) |
| `Credential` | Encrypted user secrets (e.g. OpenAI API key) | `@@unique([userId, name])` |
| `LocalUser` | Keyless local-auth user store (`passwordHash` bcrypt) | `email @unique` |

## Keyless fallbacks (`ADR-002`)

| Integration | Env trigger | Fallback behavior |
| --- | --- | --- |
| Auth | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` unset | Local bcrypt + JWT cookie (`LocalUser` model) |
| Browser | `BRIGHTDATA_WS_URL` / `BRIGHTDATA_PROXY_*` unset | Local headless Puppeteer Chromium |
| AI Extraction | No node credential & `OPENAI_API_KEY` unset | Returns tutorial `mockExtractedData` JSON |
| Database | Required (`DATABASE_URL`) | Neon PostgreSQL (`postgresql://...`, SSL required) |

## Remaining architectural notes

1. `actions/workflows/runWorkflow.ts` and `execute/route.ts` use in-process fire-and-forget execution (no durable queue).
2. All 4 security hardening items from the initial 2026-12-21 audit (`deliverViaWebhookExecutor` SSRF guard, `/api/workflows/cron` Bearer auth, `secure` cookie flag in production, and `createCredential` `select` projection) are closed (`ADR-005`).
