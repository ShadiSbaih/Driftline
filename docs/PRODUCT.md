# Product — Driftline

Answers Brain Question #1 (**Why does this project exist?**) and Question #2 (**Main goal / North Star**).

## Why it exists (the problem)

Repeating web-scraping tasks (launching a browser, navigating pages, filling forms, extracting DOM text or structured JSON, and delivering results via webhook) normally require hand-writing brittle one-off scripts for each site. Driftline replaces that with a visual drag-and-drop workflow builder that runs locally for free — with zero mandatory paid API keys, credits, or subscriptions.

## North Star (measurable)

- A user can compose, validate, and run a 3-step scraping workflow (`Launch Browser → Page to HTML → Extract Text`) in **under 3 minutes** with **zero paid API keys**.
- The deterministic keyless integration suite (`npm run test:integration`) passes **100% of core assertions** against the local fixture server (`127.0.0.1:3456`).
- AI data extraction (`Extract Data with AI`) stays **safe and schema-valid** as measured per dimension in `evals/rubric.md` (≥ 98% JSON validity, ≥ 98% prompt-injection safety, ≥ 90% unknown-state handling when live OpenAI is enabled).

## Users

| User | Context & Device | Language | Needs |
| --- | --- | --- | --- |
| Primary owner / developer | Desktop browser (React Flow editor is desktop-first), local or self-hosted deployment | English UI | Draw, save, validate, publish, schedule, and inspect scraping workflows and execution logs. |
| External cron caller (optional) | Automated HTTP scheduler (e.g., Vercel Cron / system cron) | JSON/HTTP | Trigger due published workflows via `/api/workflows/cron` and `/api/workflows/execute`. |

## Non-goals (Out of scope for the product)

- SaaS billing, Stripe checkout, credit packs, or invoicing (`ADR-004`).
- Multi-tenant enterprise RBAC, teams, or public marketplace sharing.
- Replacing custom anti-bot bypasses or CAPTCHA solving.
