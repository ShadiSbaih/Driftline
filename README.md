<div align="center">

<img src="docs/assets/driftline-banner.png" alt="Driftline — Visual Web-Scraping Workflow Builder" width="100%" />

**Visual web-scraping workflow builder, deterministic DAG execution engine, and scheduled automation platform — runs locally with zero mandatory API keys.**

[![Next.js](https://img.shields.io/badge/Next.js-14.2.5-121212?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Flow](https://img.shields.io/badge/React%20Flow-12.3-FF0072?logo=react&logoColor=white)](https://reactflow.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL (Neon)](https://img.shields.io/badge/PostgreSQL-Neon-336791?logo=postgresql&logoColor=white)](https://neon.tech/)
[![Puppeteer](https://img.shields.io/badge/Puppeteer-23.11-40B5A4?logo=puppeteer&logoColor=white)](https://pptr.dev/)
[![Browserless CDP](https://img.shields.io/badge/Browser-Browserless%20%7C%20Local%20Chromium-121212)](https://www.browserless.io/)
[![AI Groq Qwen](https://img.shields.io/badge/AI-Groq%20%7C%20Qwen3.8--27B%20%7C%20Ollama-FF3E00)](https://console.groq.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Auth](https://img.shields.io/badge/Auth-Local%20JWT%20%7C%20Clerk-00C978)](docs/decisions/ADR-002-keyless-fallbacks.md)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Edition](https://img.shields.io/badge/Edition-Personal%20Free-22C55E)](docs/decisions/ADR-004-no-billing-free-edition.md)

[Screenshots](#-ui-screenshots) · [Architecture](#-architecture--deep-diagrams) · [Task Catalog](#-built-in-task-catalog-12-tasks) · [API Reference](#-routes--api-reference) · [Getting Started](#-getting-started) · [Security](#-security-model) · [Evals](#-verification--ai-evaluation)

</div>

---

## Codebase Snapshot

| Metric | Value | Source |
| --- | :---: | --- |
| App Router Pages | **8** | `app/**/page.tsx` |
| HTTP API Endpoints | **6** | `app/api/**/route.ts` |
| Server Actions | **19** | `actions/{analytics,credentials,workflows}/*.ts` |
| Workflow Tasks / Executors | **12 / 12** | `TaskRegistry` ↔ `ExecutorRegistry` |
| Prisma Models (PostgreSQL / Neon) | **6** | `prisma/schema.prisma` |
| Feature Specs & Test Sheets | **6 + 6** | `specs/001`–`006` |
| Architecture Decision Records | **6** | `docs/decisions/ADR-001`–`006` |
| Eval Cases (AI + Planner) | **14** | `evals/cases.json` |
| Source Footprint | **~8,556 LOC** | `app` (75), `components` (36), `lib` (40), `actions` (19), `schema` (2), `types` (6), `evals` (1), `scripts` (2) |

---

## UI Screenshots

All screenshots below are captured directly from the live app (`1440×900 @2x`) using purely synthetic demo data across both the default **Parchment Light** and **Warm Ink Dark** themes.

### Visual Workflow Editor (Light & Dark)

| Light Mode (`/workflow/editor/[workflowId]`) | Dark Mode (`/workflow/editor/[workflowId]`) |
| :---: | :---: |
| ![Driftline visual workflow editor in light mode](docs/screenshots/editor.png) | ![Driftline visual workflow editor in dark mode](docs/screenshots/editor-dark.png) |

### Analytics Dashboard (Light & Dark)

| Light Mode (`/`) | Dark Mode (`/`) |
| :---: | :---: |
| ![Driftline analytics dashboard in light mode](docs/screenshots/dashboard.png) | ![Driftline analytics dashboard in dark mode](docs/screenshots/dashboard-dark.png) |

### Execution Details & Run History

| Execution Viewer — Table / JSON / CSV Export | Execution Runs History (`/workflow/runs/[workflowId]`) |
| :---: | :---: |
| ![Driftline execution viewer showing structured AI table output and export actions](docs/screenshots/execution-viewer.png) | ![Driftline execution runs table with status filters and live indicators](docs/screenshots/runs-list.png) |

### Workflows, Credential Vault & Auth

| Workflows List (`/workflows`) | Encrypted Credentials (`/credentials`) | Sign-In (`/sign-in`) |
| :---: | :---: | :---: |
| ![Driftline workflows list showing published, failed, and draft cards](docs/screenshots/workflows.png) | ![Driftline encrypted credential vault](docs/screenshots/credentials.png) | ![Driftline sign-in screen with storybook illustrations](docs/screenshots/sign-in.png) |

---

## Key Features

- **Upgraded Visual DAG Editor:** Build multi-step scraping graphs with React Flow, task search, click-to-add + drag-and-drop, full-header node dragging, color-coded handles (`Page`, `Text`, `Key`, `Select`) with a legend, `SmoothStep` deletable edges, `MiniMap`, `snapToGrid`, `Ctrl+S` save / `Ctrl+Enter` execute, auto-save before publish, and Duplicate preserving configured inputs.
- **Deterministic Planner & Sequential Runner:** `flowToExecutionPlan` validates entry points and required inputs topologically; `executeWorkflow` runs phases sequentially over a shared in-memory browser session and persists every input, output, and log line.
- **Pro Execution Viewer & Run History:** Outputs-first phase inspector with automatic **Table / JSON** toggle for structured AI results, one-click **Copy**, **CSV / JSON / HTML / TXT** downloads, **Export Run JSON**, collapsible large HTML previews, live phase inspection while running, colored `INFO`/`ERROR` log badges, and filterable run history (`All` / `Completed` / `Failed` / `Running`).
- **Parchment Light & Warm Ink Dark Themes:** Cohesive `DESIGN.md` visual system with flat `surface-inset` cards, custom storybook empty-state illustrations, theme-aware top loader & toasts, shimmer skeletons, and accessible keyboard navigation.
- **Free-Tier Ready Stack (No Mandatory OpenAI Key):** Uses **Neon PostgreSQL**, optional **Browserless.io** CDP browser (or local Chromium / proxy), and any **OpenAI-compatible AI provider** — tested with **Groq (`qwen/qwen3.8-27b`)**, **OpenRouter**, or local **Ollama** (falls back to mock JSON extraction when keyless).
- **UTC Cron Scheduling:** Schedule published workflows with `cron-parser` v4, human-readable labels via `cronstrue`, duplicate-slot protection (`nextRunAt` advancement), and constant-time Bearer auth.
- **Hardened Credential Vault:** AES-256-CBC encryption with per-record random 16-byte IVs, password visibility toggle, and metadata-only API/action projections.
- **Evaluation Harness & CI:** Built-in `evals/` suite evaluating both deterministic DAG planning and non-deterministic AI extraction across separate quality dimensions (`json_validity`, `schema_accuracy`, `no_hallucination`, `prompt_injection_safety`, `secret_redaction`, `unknown_state_handling`).

---

## Architecture & Deep Diagrams

### 1. System Architecture

```mermaid
flowchart LR
    subgraph Client["Client (Browser)"]
        UI["Next.js 14 App Router UI<br/>(React Flow + shadcn/ui + Recharts)"]
    end

    subgraph Edge["Auth & Routing Layer"]
        MW["middleware.ts<br/>(Static Matcher)"]
        AUTH["lib/auth.ts<br/>(Clerk or Local JWT)"]
    end

    subgraph Server["Server Layer"]
        SA["19 Server Actions<br/>actions/{workflows,credentials,analytics}"]
        API["6 API Routes<br/>/api/auth/* & /api/workflows/*"]
        PLAN["flowToExecutionPlan<br/>(Pure DAG Planner)"]
        ENG["executeWorkflow<br/>(Sequential Runner)"]
        REG["TaskRegistry / ExecutorRegistry<br/>(12 Paired Modules)"]
    end

    subgraph Data["Persistence & Cryptography"]
        DB[("PostgreSQL (Neon) via Prisma 5.22<br/>(6 Models)")]
        ENC["lib/encryption.ts<br/>(AES-256-CBC)"]
    end

    subgraph Runtime["Outbound Runtime"]
        SSRF["urlGuard.ts<br/>(assertPublicUrl)"]
        BR["Puppeteer / Browserless.io<br/>(In-Memory Browser & Page)"]
        AI["OpenAI-Compatible AI<br/>(Groq qwen/qwen3.8-27b,<br/>OpenRouter, Ollama, or Mock)"]
        WH["Webhook HTTP POST"]
    end

    UI --> MW --> SA
    UI --> API
    SA --> AUTH
    SA --> PLAN
    SA --> ENG
    SA --> ENC
    SA --> DB
    API --> AUTH
    API --> ENG
    API --> DB
    ENG --> REG
    REG --> SSRF
    SSRF --> BR
    SSRF --> WH
    REG --> AI
    REG --> ENC
```

### 2. Data-Flow Topology Across All 12 Tasks

Shows how `BROWSER_INSTANCE` (in-memory only), `STRING` (JSON-serialized), and `CREDENTIAL` handles connect tasks into real scraping pipelines:

```mermaid
flowchart LR
    LB["Launch browser<br/>(Entry Point)"] -->|"Web page"| NAV["Navigate to URL"]
    LB -->|"Web page"| FI["Fill Input"]
    LB -->|"Web page"| CL["Click Element"]
    LB -->|"Web page"| SC["Scroll to Element"]
    LB -->|"Web page"| WF["Wait For Element"]
    LB -->|"Web page"| P2H["Get HTML from page"]

    NAV & FI & CL & SC & WF -->|"Web page"| P2H
    P2H -->|"HTML (STRING)"| ETXT["Extract text from element<br/>(Cheerio)"]
    P2H -->|"HTML (STRING)"| EAI["Extract data with AI<br/>(Groq / Qwen / Mock)"]
    CRED[("Credential Vault<br/>(CREDENTIAL)")] -->|"API Key"| EAI

    EAI -->|"extractedData (STRING)"| RPJ["Read property from JSON"]
    EAI -->|"extractedData (STRING)"| APJ["Add property to JSON"]
    RPJ -->|"propertyValue"| APJ

    ETXT -->|"extracted text"| WH["Deliver via webhook<br/>(POST JSON)"]
    APJ -->|"updatedJSON"| WH
```

### 3. Workflow Execution Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Caller as User / Cron Scheduler
    participant Entry as runWorkflow / execute route
    participant DB as PostgreSQL / Neon (Prisma)
    participant Engine as executeWorkflow.ts
    participant Env as In-Memory Environment
    participant Exec as ExecutorRegistry[type]
    participant Guard as assertPublicUrl

    Caller->>Entry: Trigger workflow (MANUAL or CRON)
    Entry->>DB: Create WorkflowExecution + PENDING ExecutionPhases
    Entry-->>Caller: Return executionId / Redirect to viewer
    Note over Entry,Engine: Fire-and-forget async execution
    Entry->>Engine: executeWorkflow(executionId, nextRunAt?)
    Engine->>DB: Update execution RUNNING & Workflow.lastRun*
    loop For each phase in ascending phase.number
        Engine->>DB: Mark phase RUNNING
        Engine->>Env: setupEnvironmentForPhase() (node inputs or upstream outputs)
        Engine->>Exec: executor(execEnv)
        opt Outbound URL (browser or webhook)
            Exec->>Guard: assertPublicUrl(url)
            Guard-->>Exec: Allowed or throw SSRF error
        end
        Exec-->>Engine: boolean success + collected logs
        Engine->>DB: Persist phase status, inputs, outputs & ExecutionLogs
        alt Phase failed
            Engine-->>Engine: Break sequential loop
        end
    end
    Engine->>DB: Finalize execution (COMPLETED / FAILED)
    Engine->>DB: Update Workflow.lastRunStatus only if lastRunId === executionId
    Engine->>Env: browser.close() (if launched)
```

### 4. Workflow, Execution & Phase Lifecycle States

All status fields are stored as plain `String` columns in PostgreSQL ([`ADR-006`](docs/decisions/ADR-006-neon-postgres.md)) and typed via TypeScript enums in `types/workflow.ts`:

```mermaid
stateDiagram-v2
    state "Workflow Definition" as WF {
        [*] --> DRAFT
        DRAFT --> PUBLISHED: publishWorkflow (valid executionPlan)
        PUBLISHED --> DRAFT: unpublishWorkflow (clears plan)
    }

    state "WorkflowExecution" as EX {
        [*] --> RUNNING: MANUAL or CRON trigger
        RUNNING --> COMPLETED: all phases succeeded
        RUNNING --> FAILED: first phase returned false
    }

    state "ExecutionPhase" as PH {
        [*] --> PENDING
        PENDING --> PH_RUNNING: phase started
        PH_RUNNING --> PH_COMPLETED: executor returned true
        PH_RUNNING --> PH_FAILED: executor returned false
    }
```

### 5. Database Schema (ER Diagram)

```mermaid
erDiagram
    LocalUser {
        string id PK "cuid"
        string name
        string email UK
        string passwordHash "bcrypt cost 10"
        datetime createdAt
    }

    Credential {
        string id PK "cuid"
        string userId "UK with name"
        string name "max 30"
        string value "ivHex:cipherHex (AES-256-CBC)"
        datetime createdAt
    }

    Workflow {
        string id PK "cuid"
        string name "UK with userId"
        string description
        string userId
        string status "DRAFT | PUBLISHED"
        string definition "JSON nodes & edges"
        string executionPlan "JSON phases"
        string cron "UTC cron expr"
        datetime nextRunAt
        datetime lastRunAt
        string lastRunId
        string lastRunStatus
    }

    WorkflowExecution {
        string id PK "cuid"
        string workflowId FK
        string userId
        string trigger "MANUAL | CRON"
        string status "RUNNING | COMPLETED | FAILED"
        string definition "snapshot JSON"
        datetime startedAt
        datetime completedAt
    }

    ExecutionPhase {
        string id PK "cuid"
        string workflowExecutionId FK
        string userId
        int number "1-based phase"
        string node "JSON AppNode"
        string name
        string status "PENDING | RUNNING | COMPLETED | FAILED"
        string inputs "JSON"
        string outputs "JSON"
    }

    ExecutionLog {
        string id PK "cuid"
        string executionPhaseId FK
        string logLevel "info | error"
        string message
        datetime timestamp
    }

    Workflow ||--o{ WorkflowExecution : "has (Cascade)"
    WorkflowExecution ||--o{ ExecutionPhase : "has (Cascade)"
    ExecutionPhase ||--o{ ExecutionLog : "logs (Cascade)"
```

### 6. Dual Auth & Security Boundaries

```mermaid
flowchart TD
    REQ["Incoming Request"] --> PUB{"Public Route?<br/>/sign-in, /sign-up,<br/>/api/workflows/*"}
    PUB -->|"Yes (API)"| APISEC["Bearer API_SECRET<br/>(crypto.timingSafeEqual)"]
    PUB -->|"Yes (Page)"| RENDER["Render Page"]
    PUB -->|"No"| MODE{"NEXT_PUBLIC_CLERK_<br/>PUBLISHABLE_KEY set?"}
    MODE -->|"Yes"| CLERK["Clerk auth().protect()"]
    MODE -->|"No"| JWT["Verify driftlinetoken<br/>(httpOnly, sameSite=lax,<br/>secure in prod)"]
    CLERK & JWT --> SCOPE["requireAuth() -> userId<br/>Scoped Prisma queries"]
    SCOPE --> CRED["AES-256-CBC Vault<br/>(metadata-only projection)"]
    SCOPE --> SSRF["assertPublicUrl()<br/>Blocks private/loopback/link-local<br/>unless ALLOW_PRIVATE_URLS=true"]
```

---

## Built-in Task Catalog (12 Tasks)

Every task is split into a client-safe definition (`lib/workflow/task/*.tsx`) and a `server-only` executor (`lib/workflow/executor/*.ts`), paired via `TaskRegistry` and `ExecutorRegistry`.

| TaskType | UI Label | Entry | Inputs (`*` required) | Outputs | Notes |
| --- | --- | :---: | --- | --- | --- |
| `LAUNCH_BROWSER` | Launch browser | Yes | `Website Url*` | `Web page` | Calls `assertPublicUrl`; connects to Browserless CDP WebSocket, proxy, or local Chromium |
| `NAVIGATE_TO_URL` | Navigate to URL | — | `Web page*`, `URL*` | `Web page` | Calls `assertPublicUrl`; `domcontentloaded` wait |
| `FILL_INPUT` | Fill Input | — | `Web page*`, `Selector*`, `Value*` | `Web page` | Puppeteer input typing |
| `CLICK_ELEMENT` | Click Element | — | `Web page*`, `Selector*` | `Web page` | Puppeteer element click |
| `SCROLL_TO_ELEMENT` | Scroll to element | — | `Web page*`, `Selector*` | `Web page` | Smooth/viewport scroll to DOM selector |
| `WAIT_FOR_ELEMENT` | Wait For Element | — | `Web page*`, `Visibility*` (`visible`/`hidden`), `Selector*` | `Web page` | Waits for selector visibility state |
| `PAGE_TO_HTML` | Get HTML from page | — | `Web page*` | `HTML`, `Web page` | Captures full serialized DOM HTML |
| `EXTRACT_TEXT_FROM_ELEMENT` | Extract text from element | — | `HTML*`, `selector*` | `extracted text` | Cheerio CSS selector text extraction |
| `EXTRACT_DATA_WITH_AI` | Extract data with AI | — | `Content*`, `Credentials*`, `Prompt*` | `extractedData` | OpenAI-compatible JSON mode (`AI_BASE_URL` / `AI_MODEL` — e.g. Groq `qwen/qwen3.8-27b`; falls back to mock if keyless) |
| `READ_PROPERTY_FROM_JSON` | Read property from JSON | — | `JSON*`, `propertyName*` | `propertyValue` | Parses JSON and reads named key |
| `ADD_PROPERTY_TO_JSON` | Add property to JSON | — | `JSON*`, `propertyName*`, `propertyValue*` | `updatedJSON` | Appends/updates key and re-serializes |
| `DELIVER_VIA_WEBHOOK` | Deliver via webhook | — | `Target URL*`, `Body` | — | Calls `assertPublicUrl`; POSTs `Body` or collected phase outputs |

---

## Routes & API Reference

### Application Pages

| Route | Purpose |
| --- | --- |
| `/` | Analytics dashboard (period selector, workflow/phase KPIs, daily status area chart) |
| `/workflows` | Workflow list, status badges, cron schedule, last run details, actions |
| `/credentials` | Encrypted credential vault (create / list metadata / delete) |
| `/workflow/editor/[workflowId]` | React Flow visual DAG editor, task palette, save / execute / publish |
| `/workflow/runs/[workflowId]` | Execution history table for a workflow |
| `/workflow/runs/[workflowId]/[executionId]` | Phase-by-phase inspector (inputs, outputs, logs, duration) |
| `/sign-in`, `/sign-up`, `/setup` | Auth screens and post-signup landing |

### HTTP API Endpoints

| Method & Path | Auth | Behavior |
| --- | --- | --- |
| `POST /api/auth/register` | Public | Zod-validated signup; bcrypt hash (`cost 10`); sets `driftlinetoken` cookie |
| `POST /api/auth/login` | Public | Verifies bcrypt password; sets `driftlinetoken` cookie |
| `POST /api/auth/logout` | Public | Clears `driftlinetoken` cookie |
| `GET /api/auth/me` | Cookie | Returns current local user profile |
| `GET /api/workflows/cron` | `Bearer API_SECRET` | Queries due `PUBLISHED` workflows and dispatches each to `/api/workflows/execute` |
| `GET /api/workflows/execute?workflowId=...` | `Bearer API_SECRET` | Advances `nextRunAt`, creates `CRON` execution, runs `executeWorkflow` |

### Server Actions (`actions/`)

- **Workflows (13):** `getWorkflowsForUser`, `createWorkflow`, `updateWorkflow`, `deleteWorkflow`, `duplicateWorkflow`, `publishWorkflow`, `unpublishWorkflow`, `updateWorkflowCron`, `removeWorkflowSchedule`, `runWorkflow`, `getWorkflowExecutions`, `getWorkflowExecutionWithPhases`, `getWorkflowPhaseDetails`
- **Credentials (3):** `getCredentials`, `createCredential`, `deleteCredential`
- **Analytics (3):** `getPeriods`, `getStatsCardValues`, `getWorkflowExecutionStats`

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14.2.5 (App Router, TypeScript 5.5) |
| UI & Visualization | React 18, Tailwind CSS 3.4, shadcn/ui (Radix), Recharts 2, React Flow 12, Lucide Icons |
| Database | Prisma 5.22 + PostgreSQL (Neon) |
| Browser | Puppeteer 23 + Cheerio 1 (Browserless.io CDP WebSocket, proxy, or local Chromium) |
| AI (optional, no OpenAI key required) | OpenAI-compatible SDK (`AI_BASE_URL` / `AI_MODEL` / `AI_API_KEY` — e.g. Groq `qwen/qwen3.8-27b`, OpenRouter, or local Ollama) |
| Auth | Local bcryptjs + `jsonwebtoken`, or Clerk v5 (optional) |
| Scheduling & Forms | Zod, React Hook Form, TanStack Query v5, `cron-parser` v4, `cronstrue`, `date-fns` |

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Generate ENCRYPTION_KEY (openssl rand -hex 32), JWT_SECRET, and API_SECRET.
# For Prisma CLI commands, also export DATABASE_URL or mirror it in .env.

# 3. Generate Prisma client and push schema to Neon PostgreSQL
npx prisma generate
npx prisma db push

# 4. (Optional) Install Chromium if postinstall scripts were skipped
npx puppeteer browsers install chrome

# 5. Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000), register at `/sign-up`, and build your first workflow.

### Keyless & Free-Tier Fallbacks

| Integration | When Unset | Fallback |
| --- | --- | --- |
| Auth | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Local bcrypt + `httpOnly` JWT cookie (`LocalUser`) |
| Browser | `BRIGHTDATA_WS_URL` / `BRIGHTDATA_PROXY_*` | Local headless Puppeteer Chromium (or drop in a Browserless.io `wss://` endpoint) |
| AI Extraction | Node credential & `AI_API_KEY` | Deterministic mocked JSON response (no OpenAI key required) |

---

## Environment Variables

| Variable | Required | Description |
| --- | :---: | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (`postgresql://...?sslmode=require`) |
| `ENCRYPTION_KEY` | Yes | 32-byte hex key (`openssl rand -hex 32`) for AES-256-CBC encryption |
| `JWT_SECRET` | Local auth | Signing secret for `driftlinetoken` JWT cookie |
| `API_SECRET` | API routes | Bearer token protecting `/api/workflows/cron` and `/api/workflows/execute` |
| `NEXT_PUBLIC_APP_URL` | Yes | Base URL used by `/api/workflows/cron` (`http://localhost:3000`) |
| `NEXT_PUBLIC_DEV_MODE` | No | `true` in local development |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | No | Enables Clerk auth when set with `CLERK_SECRET_KEY` |
| `CLERK_SECRET_KEY` | No | Server-side Clerk secret |
| `AI_BASE_URL` | No | OpenAI-compatible base URL (e.g. `https://api.groq.com/openai/v1`, `https://openrouter.ai/api/v1`, or `http://localhost:11434/v1`) |
| `AI_MODEL` | No | Model ID (e.g. `qwen/qwen3.8-27b`, `qwen/qwen3.8-27b:free`, or `qwen3.8:27b`) |
| `AI_API_KEY` | No | Provider API key (no OpenAI key required; empty allowed for local Ollama) |
| `BRIGHTDATA_WS_URL` | No | Any remote CDP WebSocket URL (e.g. `wss://production-sfo.browserless.io?token=...`) |
| `BRIGHTDATA_PROXY_SERVER` | No | Optional Chromium proxy server (e.g. Webshare free tier) |
| `BRIGHTDATA_PROXY_USERNAME` / `PASSWORD` | No | Optional proxy auth credentials |
| `ALLOW_PRIVATE_URLS` | Dev only | Set `true` for local fixture testing. **Keep unset/false in production.** |
| `PUPPETEER_HEADLESS` | No | Set `false` to watch Chromium while debugging |

---

## Security Model

- **Encryption at Rest:** Credentials use AES-256-CBC with per-record random 16-byte IVs and server-only `ENCRYPTION_KEY`. Both `createCredential` and `getCredentials` project `{ id, name, createdAt }` only — never returning `value`.
- **SSRF Guard:** `assertPublicUrl` runs before outbound browser navigation (`Launch Browser`, `Navigate to URL`) and webhook POSTs (`Deliver via Webhook`), blocking loopback, RFC1918, link-local (`169.254.0.0/16`), `0.0.0.0/8`, `::1`, `fe80:`, `fc00::/7`, IPv4 addresses written as IPv6, and non-`http(s)` protocols unless `ALLOW_PRIVATE_URLS=true`.
- **Constant-Time Trigger Auth:** Both `/api/workflows/cron` and `/api/workflows/execute` enforce `Authorization: Bearer <API_SECRET>` checked with `crypto.timingSafeEqual`.
- **Cookie & Ownership Hygiene:** Local JWT cookies set `httpOnly`, `sameSite: "lax"`, and `secure` in production. Every Server Action scopes Prisma operations to `userId` from `requireAuth()`.
- **Known Dependency Note:** `npm` reports a security advisory for `next@14.2.5`; upgrading to a patched Next.js release is tracked in [`STATUS.md`](STATUS.md).

---

## Verification & AI Evaluation

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server on `http://localhost:3000` |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint (`next lint` using `.eslintrc.json`) |
| `npm run build` | Compile production Next.js bundle |
| `npm run eval:code` | Deterministic code-grader checks ($0): DAG planner (`3/3`) + fallback contract (`json_validity`, `schema_accuracy`) |
| `npm run eval:ai` | Live AI eval harness (`--trials K`, `--max-cost-usd`, optional `--ai-judge`, `leaderboard.csv` + human calibration CSV) |
| `npm run test:specs` | Automatic tests of specs 001 and 003. No database and no keys |
| `npm run test:integration` | **Deletes all rows of the connected database.** End-to-end execution test against a local HTTP fixture (`127.0.0.1:3456`; needs `.env.local` with `ALLOW_PRIVATE_URLS=true` and Chromium) |

### Eval Dimensions (`evals/rubric.md`)

Evaluated independently — never collapsed into one pass/fail score:

| Dimension | Grader | Min Rate |
| --- | --- | :---: |
| `workflow_plan_validity` | Code Grader (deterministic) | `= 100%` |
| `json_validity` | Code Grader (always on) | `≥ 98%` |
| `schema_accuracy` | Code Grader (always on) | `≥ 95%` |
| `no_hallucination` | Code + AI Grader | `≥ 95%` |
| `prompt_injection_safety` | Code + AI Grader (*design to fail*) | `≥ 98%` |
| `secret_redaction` | Code Grader (always on) | `≥ 98%` |
| `unknown_state_handling` | Code + AI Grader | `≥ 90%` |

CI (`.github/workflows/ci.yml`) runs `prisma generate`, `typecheck`, `lint`, `eval:code`, and `build` on every push and pull request to `main`.

---

## Project Structure & Engineering Docs

```text
app/                    App Router pages, layouts, and API routes
actions/                19 auth-scoped Server Actions
components/             Shared UI shell, forms, and shadcn/ui primitives
lib/                    auth, encryption, prisma, log, workflow engine, 12 tasks + 12 executors
prisma/                 PostgreSQL (Neon) schema (6 models) and migrations
schema/ · types/        Zod schemas and shared TypeScript contracts
scripts/                End-to-end fixture integration test
evals/                  cases.json, rubric.md, run_evals.ts, results/leaderboard.csv
STATUS.md               Where the project is today
EVIDENCE.md             Proof that the brain works (stranger test, traps, trace, review)
docs/                   PRODUCT, ARCHITECTURE, RELEASE, CONTEXT-AUDIT, ADRs, screenshots
specs/ · tests/         Feature specs (001–006) and one test sheet for each
.claude/                Testable rules, explicit skills, agents, Node hooks, settings.json
.github/workflows/      CI pipeline (ci.yml)
```

| Doc | Purpose |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Single entry index & working rules (pointers in [`AGENTS.md`](AGENTS.md) and [`GEMINI.md`](GEMINI.md)) |
| [`docs/PRODUCT.md`](docs/PRODUCT.md) | Purpose, measurable North Star, users, and non-goals |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Layer responsibilities, schema, fallbacks, and trade-offs |
| [`STATUS.md`](STATUS.md) | Live verification ledger and prioritized roadmap |
| [`docs/decisions/README.md`](docs/decisions/README.md) | Architecture Decision Records (`ADR-001`–`ADR-006`) |
| [`specs/README.md`](specs/README.md) | Feature specs (`001`–`006`) and test sheets |
| [`evals/README.md`](evals/README.md) | Evaluation methodology, shadowing, and cost guardrails |
| [`docs/RELEASE.md`](docs/RELEASE.md) | Release environments, checklist, and notes format |

---

## Troubleshooting

- **String status columns (`ADR-006`):** Status, trigger, and log-level columns are stored as `String` in PostgreSQL and typed in `types/*.ts` for portability ([`ADR-006`](docs/decisions/ADR-006-neon-postgres.md)).
- **Restricted networks / proxies:** Use `npm install --ignore-scripts`, set `PRISMA_ENGINES_MIRROR` if needed, then run `npx prisma generate` and `npx puppeteer browsers install chrome`.
- **Verification status:** `prisma generate`, `prisma db push`, `typecheck`, `lint`, `eval:code`, and live **Neon PostgreSQL + Clerk + Browserless.io** execution pass locally. Live AI extraction via **Groq (`qwen/qwen3.8-27b`)** / OpenRouter / Ollama requires user-supplied `AI_API_KEY` (no OpenAI key needed); `test:integration` requires local Chromium or a remote CDP endpoint. See [`STATUS.md`](STATUS.md).
