# Skills Policy (`skills.md`)

Per Lecture 08 of *AI in the Workplace*: skills are **not** auto-triggered implicitly across unrelated sessions. This prevents wrong-skill activation and saves tokens.

## Invocation rule

Invoke skills **explicitly by slash command**:

| Command | File | Purpose |
| --- | --- | --- |
| `/add-workflow-task` | `.claude/skills/add-workflow-task/SKILL.md` | Add a new workflow task across `types/task.ts`, `TaskRegistry`, `ExecutorRegistry`, and `specs/002`. |
| `/spec-review` | `.claude/skills/spec-review/SKILL.md` | Audit a spec against the 6 required components, EARS clarity, and actual code parity. |
| `/release-notes` | `.claude/skills/release-notes/SKILL.md` | Generate standardized release notes from `specs/`, `specs/tests-*.md`, and `docs/STATUS.md`. |

## When NOT to use a skill

- One-off exploratory research or large migrations → use a sub-agent (free context) instead.
- Background/event-driven status updates → use `.claude/agents/status-keeper.md`.
