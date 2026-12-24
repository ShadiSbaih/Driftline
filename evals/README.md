# Evaluation Suite (`evals/`)

Applies Lectures 13 & 14 of *AI in the Workplace* directly to Driftline's non-deterministic AI feature (`lib/workflow/executor/extractDataWithAiExecutor.ts`) and deterministic planner (`lib/workflow/executionPlan.ts`).

## Why normal unit tests aren't enough (4 differences)

| Dimension | Normal code (`flowToExecutionPlan`) | AI Extraction (`ExtractDataWithAiExecutor`) |
| --- | --- | --- |
| Input → Output | Same input → same output forever | Same input → different JSON across runs/models |
| Actions | One deterministic step | Prompt → LLM call → JSON output |
| Format | Strict typed return value | Free-form JSON generated from untrusted HTML |
| Failures | Throws / fails cleanly | Can pass `JSON.parse` while silently hallucinating with high confidence |

## Evaluation anatomy

```text
Task (cases.json)
  -> Harness (run_evals.ts, K trials)
  -> Record (transcript + outcome + latency_ms + estimated cost_usd)
  -> Graders:
       1. Code Grader (ALWAYS ON — deterministic facts)
       2. AI Grader / LLM-as-a-judge (optional --ai-judge — policy/grounding)
       3. Human Checks (calibration sample -> results/human_calibration_sample.csv)
  -> Separate-dimension scores vs rubric.md minimum thresholds
  -> leaderboard.csv
```

## Modes

- **Code mode (default, free, $0):**
  ```bash
  npm run eval:code
  ```
  Validates `evals/cases.json`, runs the `flowToExecutionPlan` cases (error type and number of phases), and grades one fixed sample answer to check the Code Grader itself. It does not call OpenAI and does not run the real AI step. `npm run test:specs` runs the real step without a key.
- **Live mode (paid, requires `AI_API_KEY` or `OPENAI_API_KEY`, and human approval):**
  ```bash
  npm run eval:ai -- --trials 3 --max-cost-usd 0.50
  ```
  **Known gap:** this mode uses its own, stricter prompt (`evals/run_evals.ts`), not the prompt of the product (`extractDataWithAiExecutor.ts`). Use one shared prompt before you trust a live score.
  Add `--model <model>` to compare models (experimental design: **start expensive/capable → step down to cheapest that meets every rubric threshold**), and `--ai-judge` to enable the optional AI grader.

## Shadowing & Golden Path

- Before switching `extractDataWithAiExecutor.ts` from `gpt-4o-mini` to another model/provider, run the candidate model in **shadow mode** against the same `cases.json` (or a rolling live sample of recent approved extractions) and compare `leaderboard.csv` rows on Accuracy, Cost, and Latency.
- **Golden path & tolerance:** When multiple AI judges agree within tolerance, no manual review is needed; disagreements or red-flag failures (`prompt_injection_safety`, `secret_redaction`) route to `human_calibration_sample.csv`.

## Cost & safety guardrails

- `--max-cost-usd` stops live runs before exceeding the configured budget (default `0.50`).
- Never place real user data or real API keys inside `evals/cases.json`.
- Unknown/missing data must yield `null` or `"unknown"` rather than invented values.
