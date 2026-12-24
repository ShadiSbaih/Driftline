---
name: add-workflow-task
description: Add a new Driftline workflow task end-to-end across types/task.ts, lib/workflow/task/, lib/workflow/executor/, both registries, specs/002, and verification checks. Invoke explicitly with /add-workflow-task.
---

# Skill: `/add-workflow-task`

Repeatable workflow modeled as a pure function (`Input → Logic → Output`) with general and technical validators.

## Input (Parameters)

Ask the user for any missing field before writing code:
- `TASK_KEY`: UPPER_SNAKE_CASE enum name (e.g., `PARSE_TABLE`)
- `label`: human-readable node label (e.g., `Parse HTML table`)
- `icon`: Lucide icon name (verified in `lucide-react`)
- `isEntryPoint`: `true` or `false` (usually `false` — only `LAUNCH_BROWSER` is entry point)
- `inputs`: list of `{ name, type, required, hideHandle?, helperText? }`
- `outputs`: list of `{ name, type }`
- `touchesNetwork`: `true` or `false` (if `true`, MUST call `assertPublicUrl`)
- `example`: one concrete input → expected output pair

## Logic (Execution Steps)

1. Confirm the task is requested in a spec (the first rule in `CLAUDE.md`). If not, draft the spec addition in `specs/002-workflow-editor-and-planning.md` first and wait for `"go"`.
2. Add `TASK_KEY` to `TaskType` in `types/task.ts`.
3. Create `lib/workflow/task/<camelCase>.tsx` defining the task metadata, inputs, and outputs, and register it in `lib/workflow/task/registry.tsx` (`TaskRegistry`).
4. Create `lib/workflow/executor/<camelCase>Executor.ts` starting with `import "server-only";`, wrapping logic in `try/catch`, logging via `environment.log`, returning `boolean`, and calling `assertPublicUrl(url)` if `touchesNetwork === true`. Register it in `lib/workflow/executor/registry.ts` (`ExecutorRegistry`).
5. Update `specs/002-workflow-editor-and-planning.md` and `tests/tests-002.md` with the new task count and test case.
6. Run `npm run typecheck`, `npm run lint`, and `npm run eval:code`.

## Output

Summary table listing:
- Files created/modified
- Registry parity confirmation (`types/task.ts` ↔ `TaskRegistry` ↔ `ExecutorRegistry`)
- Validator results (below)

## Validators

### General Validator
- No hard-coded secrets or real personal data.
- Clear `helperText` for required inputs.
- Edge cases handled (empty input returns `false` with `environment.log.error`).

### Technical Validator
- `TASK_KEY` exists in all 3 files with identical spelling.
- Executor starts with `import "server-only";` and returns `Promise<boolean>`.
- No `switch` statement introduced in dispatch.
- `assertPublicUrl` invoked when `touchesNetwork === true`.
- `npm run typecheck` exits `0`.
