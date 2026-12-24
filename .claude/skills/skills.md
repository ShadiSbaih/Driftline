# Skills Policy (`skills.md`)

Per Lecture 08 of *AI in the Workplace*: start a skill by its name. This prevents the wrong skill and saves tokens. Claude can also see the list and may suggest one, because no setting blocks that.

## Invocation rule

Invoke skills **explicitly by slash command**:

| Command | File | Purpose |
| --- | --- | --- |
| `/add-workflow-task` | `.claude/skills/add-workflow-task/SKILL.md` | Add a new workflow task across `types/task.ts`, `TaskRegistry`, `ExecutorRegistry`, and `specs/002`. |
| `/spec-review` | `.claude/skills/spec-review/SKILL.md` | Audit a spec against the 6 required components, EARS clarity, and actual code parity. |
| `/release-notes` | `.claude/skills/release-notes/SKILL.md` | Generate standardized release notes from `specs/`, `tests/tests-*.md`, and `STATUS.md`. |

## When NOT to use a skill

- One-off exploratory research or large migrations → use a sub-agent (free context) instead.
- Background/event-driven status updates → use `.claude/agents/status-keeper.md`.
