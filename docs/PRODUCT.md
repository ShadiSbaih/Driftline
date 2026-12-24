# Product: Driftline

**The idea in one sentence:** Driftline helps people who collect data from websites to build and run a scraping workflow by drag and drop, because today they must write and repair a separate script for every site.

## Why it exists (the problem)

Collecting data from a website often means the same steps: open a browser, go to a page, fill a form, read some text, and send the result somewhere. Today each site needs its own hand-written script. When the site changes, the script breaks and someone must repair it.

Driftline replaces the scripts with a visual canvas. It is free, you can run it on your own computer, and it asks for no paid API key (`docs/decisions/ADR-002-keyless-fallbacks.md`, `docs/decisions/ADR-004-no-billing-free-edition.md`).

## North Star

A user can build, check and run a 3-step scraping workflow (`Launch browser`, `Get HTML from page`, `Extract text from element`) in **under 3 minutes** with **zero paid API keys**.

The quality limits for the AI step are written in `evals/rubric.md`. The script `evals/run_evals.ts` must use the same numbers.

## Users

| User | Situation | What they need |
| --- | --- | --- |
| Workflow owner (main user) | Works on a desktop browser (the dashboard also opens on a phone), English screens, on a local or self-hosted copy | Draw, save, check, publish, schedule and inspect workflows |
| External scheduler (optional) | A program that calls Driftline over HTTP, not a person | Start the published workflows that are due (`specs/005-cron-scheduling-and-api.md`) |

## Glossary

Use these words with exactly this meaning in every file.

| Word | Meaning |
| --- | --- |
| **Workflow** | A saved drawing of connected nodes that does one scraping job. It is a draft or published. |
| **Task** | A type of step that Driftline knows, for example `CLICK_ELEMENT`. |
| **Node** | One task placed on the canvas, with its own input values. |
| **Execution plan** | The ordered list of phases that the planner makes from the nodes and their connections. |
| **Phase** | One numbered step of the plan. Phases run one after another. |
| **Execution** | One run of a workflow, with its status, results and logs. People also say "run". |
| **Executor** | The server code that does the work of one task. |
| **Credential** | A secret, such as an API key, that a user saves under a name. It is stored encrypted. |
| **Keyless fallback** | The free local replacement that Driftline uses when an outside service has no key. |
| **SSRF** | An attack that makes our server open a private address. The URL guard blocks it. |

## What is NOT our goal

- Payments, plans or credits (`docs/decisions/ADR-004-no-billing-free-edition.md`).
- Teams, roles, or a public marketplace for workflows.
- Solving CAPTCHAs or getting around anti-bot protection.
