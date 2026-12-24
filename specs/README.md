# Feature Specifications (`specs/`)

Each feature has one concise spec (`NNN-*.md`, target 1–2 pages) and one paired test sheet (`tests/tests-NNN.md`).
All specs below were **reverse-engineered from actual Driftline code** (`docs/CONTEXT-AUDIT.md`).

## Index

| # | Spec | Test sheet | Status |
| --- | --- | --- | --- |
| `001` | [Auth & Encrypted Credentials](001-auth-and-credentials.md) | [tests-001.md](../tests/tests-001.md) | Implemented (hardened) |
| `002` | [Workflow Editor & Execution Planning](002-workflow-editor-and-planning.md) | [tests-002.md](../tests/tests-002.md) | Implemented |
| `003` | [Workflow Execution Engine](003-workflow-execution-engine.md) | [tests-003.md](../tests/tests-003.md) | Implemented (hardened) |
| `004` | [AI Data Extraction](004-ai-data-extraction.md) | [tests-004.md](../tests/tests-004.md) | Implemented (eval harness ready) |
| `005` | [Cron Scheduling & Trigger API](005-cron-scheduling-and-api.md) | [tests-005.md](../tests/tests-005.md) | Implemented (hardened) |
| `006` | [Analytics Dashboard](006-analytics-dashboard.md) | [tests-006.md](../tests/tests-006.md) | Implemented |

## IDs

- `R1` is a business rule, `AC1` is an acceptance criterion, `T01` is a test. Each number belongs to its own spec, so from outside we write `001/AC3`.
- Every AC names its rule. Every test names its AC. Every spec names its ADRs in the line "Decisions".

## Required parts of a spec

North Star, users, user stories, data fields, business rules, exact messages (when the user sees any), acceptance criteria (given / when / then), technical limits, out of scope.

Use `/spec-review <spec-path>` to check a spec before you build it.
