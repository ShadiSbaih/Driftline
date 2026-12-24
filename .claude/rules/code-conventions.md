# Rules — Code Conventions (Next.js 14 / TypeScript)

One testable concern per rule.

1. **Server-only guards:** Every module under `lib/` that imports Prisma, Puppeteer, crypto, `jsonwebtoken`, or `next/headers` must start with `import "server-only";`. Known exception today: `lib/prisma.ts`.
2. **Input validation with Zod:** Validate all Server Action form payloads and API route bodies using `zod` schemas in `schema/` or route-local schemas. Known gap today: `updateWorkflow.ts`, `runWorkflow.ts` and `updateWorkflowCron.ts` check their input without `zod`.
3. **`cron-parser` v4 API:** Import `{ parseExpression } from "cron-parser"`. Do not use `CronExpressionParser` (not exported in `cron-parser@4.9.0`).
4. **Static middleware matcher:** Keep `config.matcher` in `middleware.ts` as a static literal array (Next.js cannot statically parse conditionals there).
5. **No billing/Stripe resurrection:** Do not create `lib/stripe/`, `types/billing.ts`, `/billing`, or credit-deduction logic (`ADR-004`).
6. **Keyless fallback preserved:** Features depending on Clerk, BrightData, or OpenAI must continue to boot and run cleanly when their env keys are unset (`ADR-002`).
7. **Sheets use Radix Dialog:** Do not install `@radix-ui/react-sheet` (does not exist on npm); `components/ui/sheet.tsx` is built on `@radix-ui/react-dialog`.
8. **Type-safe UI status comparisons:** Keep `Workflow.status` typed as `string` to match the Prisma schema (`ADR-006`) and compare against the `WorkflowStatus` enum in UI code.
