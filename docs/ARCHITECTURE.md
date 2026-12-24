# Architecture — Driftline

How Driftline is built. A person owns this design: changing a layer or the storage needs a new ADR first (`docs/decisions/README.md`).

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
| Routing / Auth gate | `middleware.ts`, `lib/auth.ts` | Static matcher; Clerk `auth().protect()` when `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set, otherwise local bcrypt + JWT cookie (`driftlinetoken`). |
| Presentation | `app/`, `components/` | `(auth)`, `(dashboard)` (`Home`, `Workflows`, `Credentials`), `workflow/editor/[workflowId]`, `workflow/runs/[workflowId]/[executionId]`, `setup`. |
| Input validation | `schema/workflows.ts`, `schema/credential.ts` | Zod schemas shared by forms and Server Actions. |
| Server mutations/queries | `actions/` | Auth-scoped CRUD, publishing, cron scheduling, analytics aggregation, credential creation/listing/deletion. |
| Workflow planner | `lib/workflow/executionPlan.ts` | Pure DAG planner (`flowToExecutionPlan`) producing sequential phase numbers and validating required/connected inputs. |
| Execution engine | `lib/workflow/executeWorkflow.ts` | Loads execution definition, loops phases sequentially (`ADR-003`), persists inputs/outputs/logs, updates `Workflow.lastRun*` with race-condition guard, closes browser. |
| Tasks & Executors | `lib/workflow/task/*`, `lib/workflow/executor/*` | 12 task definitions split from 12 `server-only` executors to keep Puppeteer, Prisma, and crypto out of client bundles. |
| Browser & SSRF guard | `lib/workflow/browser.ts`, `lib/workflow/urlGuard.ts` | Connects to BrightData Scraping Browser if configured, else local Chromium. `assertPublicUrl` is the URL guard (rules R4 to R6 in `specs/003-workflow-execution-engine.md`). |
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
| AI Extraction | No credential on the node, and `AI_API_KEY` and `OPENAI_API_KEY` unset | Returns tutorial `mockExtractedData` JSON |
| Database | Required (`DATABASE_URL`) | Neon PostgreSQL (`postgresql://...`, SSL required) |

## One run, step by step

1. The user presses Run. `actions/workflows/runWorkflow.ts` checks the owner. A draft gets a new execution plan. A published workflow uses its saved plan.
2. It saves one execution and its phases, starts `lib/workflow/executeWorkflow.ts`, and opens the result page.
3. The engine takes the phases in order. For each one it collects the inputs, finds the executor in `lib/workflow/executor/registry.ts` and runs it.
4. It saves the status, inputs, outputs and logs of the phase. At the end it saves the result and closes the browser.

A run lives inside the web server, with no separate job queue (`ADR-003`).

## How to add a feature

1. **Write it down first.** Copy the shape of `specs/001-auth-and-credentials.md` into `specs/NNN-<name>.md`: rules (R), criteria (AC) and "Out of scope".
2. **Record the choice.** If you had to choose between options, add an ADR (`docs/decisions/README.md` has the template).
3. **Write the tests.** Add `tests/tests-NNN.md`, with at least one test for each AC.
4. **Build it.** Put each part in its layer from the table above. For a new step on the canvas, use the skill `/add-workflow-task`.
5. **Prove it.** Run the checks in `.claude/rules/testing-and-validation.md` and fill in the "Actual" column.
6. **Update the now.** Change `STATUS.md` in the same piece of work.
