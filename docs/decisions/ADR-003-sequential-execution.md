# ADR-003: Run phases one after another

- **Date:** 2026-12-13 (written down 2026-12-21)
- **Status:** Accepted
- **Decided by:** Shadi (project owner)

## Context

A workflow is a list of numbered phases. The workflows page also shows the last result of every workflow.

## Decision

1. Run the phases strictly one after another in `lib/workflow/executeWorkflow.ts`. Stop at the first phase that fails.
2. Keep a copy of the last run (`lastRunAt`, `lastRunId`, `lastRunStatus`) on the `Workflow` record. Update the status only if that run is still the newest one.

## Why

All phases share one open browser page. If two phases click or navigate at the same time, they break each other. The copy of the last run lets the workflows page load without searching all old runs.

## Options we rejected

| Option | Why we rejected it |
| --- | --- |
| Run independent phases in parallel | They would fight over the same browser page. |
| A job queue with separate workers | One more service to install and run, which is too much for a personal tool. |

## Consequences

- Long workflows are slower.
- A run lives inside the web server. If the server stops, the run stops too.
- Look at this decision again if Driftline moves to separate workers.
