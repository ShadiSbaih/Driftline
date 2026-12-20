> **SUPERSEDED / ARCHIVED (2026-12-21):** Do not use this file as current truth. It contains outdated claims (Stripe/billing, Prisma P1012 enum blocker, old TS errors) resolved in `docs/CONTEXT-AUDIT.md`. Use `CLAUDE.md`, `docs/ARCHITECTURE.md`, and `docs/STATUS.md` instead.

---

# driftlineâ€” Frontend Notes

Next.js 14.2.5 / TypeScript / Tailwind CSS / shadcn/ui / React Flow.
Tutorial: Kliton Bare, "Full stack SaaS driftline (15:05:58).
Contract: `~/workspace/youtube-tutorials-queue/driftlineanalysis/SYNTHESIS.md`
(Â§6 is the UI contract). Work dir: `~/workspace/youtube-tutorials-queue/driftlineproject/ddriftline.

## Frontend file inventory (172 files)

- **Scaffold** â€” `package.json`, `tsconfig.json` (paths `@/*`), `next.config.mjs`,
  `postcss.config.js`, `tailwind.config.ts` (CSS-variable theme), `components.json`,
  `.env.example`, `.gitignore`, `app/globals.css` (green shadcn theme + React Flow
  dark-mode fixes), `middleware.ts`.
- **Types** â€” `types/task.ts` (12 `TaskType` values, `TaskParamType`, `WorkflowTask`),
  `types/appNode.ts`, `types/workflow.ts`, `types/analytics.ts`, `types/billing.ts`
  (credits packs Small/Medium/Large), `types/log.ts`.
- **Task registry** â€” `lib/workflow/task/` (12 task files + `registry.tsx`),
  `lib/workflow/createFlowNode.ts`, `lib/workflow/executionPlan.ts`,
  `lib/workflow/helpers.ts`, `lib/helpers/dates.ts`, `lib/helper/phases.ts`,
  `lib/helpers/wait.ts`, `lib/utils.ts` (`cn`).
- **shadcn/ui** â€” all 26 primitives in `components/ui/`.
- **Shell / home / auth / setup** (24 files) â€” `app/layout.tsx`, `app/providers.tsx`,
  `components/providers/ThemeProvider.tsx`, `components/Logo.tsx`,
  `DesktopSidebar.tsx`, `MobileSidebar.tsx`, `BreadcrumbHeader.tsx`,
  `ThemeModeToggle.tsx`, `UserAvailableCreditsBadge.tsx`, `ReactCountUpWrapper.tsx`,
  `TooltipWrapper.tsx`, `CustomDialogHeader.tsx`, `app/not-found.tsx`,
  `app/(dashboard)/layout.tsx`, `app/(dashboard)/page.tsx` (home),
  `app/(dashboard)/home/_components/` (PeriodSelectorWrapper, PeriodSelector,
  StatsCards, StatsCard, ExecutionStatusChart),
  `app/(auth)/layout.tsx`, sign-in/sign-up catch-all pages, `components/AuthForm.tsx`,
  `app/setup/page.tsx` + `loading.tsx`.
- **Workflows / credentials / billing** (22 files) â€” workflows list page +
  `UserWorkflows`, `UserWorkflowsSkeleton`, `CreateWorkflowDialog`, `WorkflowCard`,
  `WorkflowActions`, `DeleteWorkflowDialog`, `RunButton`, `DuplicateWorkflowDialog`,
  `SchedulerDialog`, `LastRunDetails`; credentials page + `CreateCredentialDialog`,
  `CredentialCard`, `DeleteCredentialDialog`; billing page + `BalanceCard`,
  `CreditsPurchase`, `CreditUsageCard`, `CreditUsageChart`, `TransactionHistoryCard`,
  `InvoiceButton`.
- **Editor / execution viewer / history** (38 files) â€” `app/workflow/layout.tsx`,
  editor `[workflowId]/page.tsx` + `loading.tsx`, `Editor.tsx`, `FlowEditor.tsx`,
  `FlowValidationContext.tsx`, `hooks/useExecutionPlan.tsx`, nodes (`NodeComponent`,
  `NodeCard` w-[420px], `NodeHeader`, `NodeInputs`/`NodeInput`,
  `NodeOutputs`/`NodeOutput`, `Common.tsx`), params (`NodeParamField`,
  `StringParam` onBlur, `SelectParam`, `BrowserInstanceParam`, `CredentialParam`,
  `ParamProps.ts`), `TaskMenu.tsx`, `edges/DeletableEdge.tsx`, topbar (`TopBar`,
  `SaveButton`, `ExecuteButton`, `PublishButton`, `UnpublishButton`),
  `NavigationTabs.tsx`, viewer (`runs/[workflowId]/[executionId]/page.tsx`,
  `ExecutionViewerWrapper`, `ExecutionViewer`, `ExecutionLabel`,
  `PhaseStatusBadge`, `ParameterViewer`, `LogViewer`), history
  (`runs/[workflowId]/page.tsx`, `ExecutionsTable.tsx`).

Backend-owned files (not touched by the frontend build): `prisma/`, `actions/`,
`lib/workflow/executor/`, `lib/prisma.ts`, `lib/auth.ts`, `lib/encryption.ts`,
`lib/stripe/`, `lib/analytics/`, `lib/log.ts`, `lib/helper/appUrl.ts`,
`app/api/`, `scripts/`.

## Setup

```bash
npm install --ignore-scripts   # plain install fails: @prisma/engines postinstall
                               # cannot download Prisma engines (see below)
npm run dev                    # http://localhost:3000
```

**Prisma engines workaround (environment quirk, 2026-12-13):** Node's fetch to
`binaries.prisma.sh` dies with `ECONNRESET` through the egress proxy, while
`curl` works. The engine binaries were fetched with curl into
`node_modules/@prisma/engines/<version>/debian-openssl-3.0.x/` plus
`node_modules/@prisma/engines/query-engine-debian-openssl-3.0.x`,
`schema-engine-debian-openssl-3.0.x`,
`libquery_engine-debian-openssl-3.0.x.so.node`, and
`node_modules/prisma/libquery_engine-debian-openssl-3.0.x.so.node`
(Prisma 5.22.0, engines commit `605197351a3c8bdd595af2d2a9bc3025bca48ea2`).
**`@prisma/client` was missing from `package.json` entirely** â€” installed
`@prisma/client@5.22.0` with `--ignore-scripts` so the app can import it.
`node_modules/` is not shipped in the ZIP; whoever installs fresh must repeat
the curl workaround or have working Prisma downloads.

**Prisma client generation is currently blocked by a backend schema error:**
`prisma/schema.prisma` defines `enum WorkflowStatus`, which the SQLite
connector does not support (`P1012`). The client in `node_modules/.prisma/client`
was generated once from a throwaway fixed copy (`/tmp/schema-fixed.prisma`,
`status String @default("DRAFT")`, enum removed; temp file deleted afterwards)
purely to verify the build. The backend must fix the real schema the same way
and regenerate. Until then `prisma generate` fails and `next build` cannot
resolve `@prisma/client` on a fresh install.

## Keyless fallbacks (per SYNTHESIS Â§10.2)

- **No Clerk keys** â†’ local bcrypt/JWT auth (`lib/auth.ts`, backend) + `AuthForm`;
  `middleware.ts` passes every request through. The tutorial's `config.matcher`
  was conditional on the Clerk key, which Next.js cannot parse (warns and falls
  back to the default matcher) â€” the matcher is now a **static** array and the
  Clerk-vs-local decision lives in the middleware function.
- **No BrightData** â†’ local Puppeteer / fetch+Cheerio (backend executors).
- **No Stripe** â†’ simulated credits with seeded demo balance.
- **No OpenAI** â†’ mocked extraction (the tutorial itself ships `mockExtractedData`).
- SQLite is kept in all modes.

## Reconstructions and deviations (do not present as tutorial-verified)

- **Task icons:** synthesis does not state them; chosen icons are documented in
  `lib/workflow/task/registry.tsx` (Launch `Globe`, PageToHtml `Code2`,
  ExtractText `TextQuote`, FillInput `Edit3`, Click `MousePointerClick`,
  WaitForElement `Eye`, Deliver `Send`, ExtractDataWithAi `Brain`,
  ReadProperty `FileJson2`, AddProperty `Database`, Navigate `Link2`,
  Scroll `ArrowUp`).
- **Task credits:** only LAUNCH_BROWSER (5) and NAVIGATE_TO_URL (2) are stated
  clearly; the registry uses PageToHtml 2, ExtractText 2, ExtractDataWithAi 5,
  everything else 1 â€” these are reconstructions, flagged uncertain in the
  synthesis. Demo workflow cost 9 credits (5+2+2) matches the tutorial.
- **`types/workflow.ts` `Workflow.status` is `string`, not the `"DRAFT" |
  "PUBLISHED"` union:** required because the database stores it as a plain
  String (SQLite has no enums). The `WorkflowStatus` enum is kept for UI
  comparisons (`WorkflowStatus.DRAFT` etc.). Same reason
  `types/log.ts` `ExecutionLog.logLevel` is `string`.
- **`getWorkflowById` does not exist** (backend never created it): editor and
  runs pages use `getWorkflowsForUser()` + `.find(w => w.id === params.workflowId)`
  and the backend's `requireAuth()` instead of Clerk `auth()`.
- **`@radix-ui/react-sheet` does not exist** in the npm registry (404) â€” it was
  removed from `package.json`; `components/ui/sheet.tsx` is built on
  `@radix-ui/react-dialog` as canonical shadcn does.
- **`useToast`/`toast` live in `components/ui/toast.tsx`**, not
  `hooks/use-toast.ts` (the full use-toast logic is implemented there;
  `toaster.tsx` imports from `@/components/ui/toast`).
- **Sidebar button variants** `sidebarItem` / `sidebarActiveItem` were added to
  `components/ui/button.tsx` (the tutorial's button has them; they did not
  exist in the generated button).
- Brand wordmark "Driftline" â€” "Flow" emerald gradient, "Scrape" stone â€”
  reconstructed from the demo description; logo is text-based, no original
  asset was downloaded.

## Verification (2026-12-13)

- `npm install --ignore-scripts` â€” 681 packages, OK (after removing the
  nonexistent `@radix-ui/react-sheet`).
- `tsc --noEmit` â€” **zero errors in frontend-owned files.** Remaining errors are
  all backend-owned (see report): `actions/workflows/updateWorkflowCron.ts` and
  `app/api/workflows/execute/route.ts` (`CronExpressionParser` not exported by
  installed cron-parser), `lib/stripe/stripe.ts` (apiVersion
  `"2024-06-20"` vs installed stripe lib `"2025-02-24.acacia"`),
  `lib/workflow/executor/deliverViaWebhookExecutor.ts` (`phases` missing on
  `ExecutionEnvironment`), `lib/workflow/executor/extractDataWithAiExecutor.ts`
  (`userId` missing on `ExecutionEnvironment`), plus `scripts/integration-test.ts`
  (backend test script, `TaskRegistry[...]` implicit-any index).
- `next build` â€” compiles successfully and generates static pages, but fails at
  the type-check step on the backend errors above (first failure reported is
  whichever file the checker hits first). It will pass once the backend builder
  fixes its errors.
- **Dev-server smoke test** (`next dev`, no keys, SQLite `prisma/dev.db` present):
  `/`, `/workflows`, `/credentials`, `/billing`, `/setup` all **200**;
  `/sign-in` **200** with "Sign in" content. Editor/runs pages were not
  smoke-tested (they need a workflow id + auth session).
- **Not verified:** live Clerk / BrightData / Stripe / OpenAI (no keys);
  full workflow execution end-to-end (backend integration test pending);
  visual screenshot check of pages.
