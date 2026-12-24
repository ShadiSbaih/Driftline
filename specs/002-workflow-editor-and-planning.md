# Spec 002 — Workflow Editor & Execution Planning

- **Status:** Implemented
- **Source files:** `types/task.ts`, `types/appNode.ts`, `schema/workflows.ts`, `lib/workflow/task/*`, `lib/workflow/createFlowNode.ts`, `lib/workflow/executionPlan.ts`, `actions/workflows/{create,update,delete,duplicate,publish,unpublish}Workflow.ts`, `actions/workflows/getWorkflowsForUser.ts`, `app/workflow/editor/[workflowId]/*`
- **Tests:** `tests/tests-002.md`
- **Decisions:** `ADR-006`, `ADR-003`, `ADR-004`

## 1. North Star
A user can drag any of the **12 registered tasks** onto the React Flow canvas, connect handles, validate the graph with **0 false positives** for valid DAGs, and publish an immutable `executionPlan` snapshot.

## 2. Users
- **Authenticated owner** on desktop browser (React Flow canvas), English UI.

## 3. User stories
1. As a user, I create, rename/update, duplicate, and delete workflows scoped to my `userId`.
2. As a user, I build a graph from 12 task types (`LAUNCH_BROWSER`, `PAGE_TO_HTML`, `EXTRACT_TEXT_FROM_ELEMENT`, `FILL_INPUT`, `CLICK_ELEMENT`, `WAIT_FOR_ELEMENT`, `DELIVER_VIA_WEBHOOK`, `EXTRACT_DATA_WITH_AI`, `READ_PROPERTY_FROM_JSON`, `ADD_PROPERTY_TO_JSON`, `NAVIGATE_TO_URL`, `SCROLL_TO_ELEMENT`).
3. As a user, I publish a valid workflow (storing `status = "PUBLISHED"` and `executionPlan` JSON) or unpublish it back to `"DRAFT"` (clearing `executionPlan`).

## 4. Data fields
| Field | Required | Type | Rules | Example |
| --- | :---: | --- | --- | --- |
| `Workflow.name` | yes | `String` | `min(1).max(50)`, unique per `userId` | `"Demo workflow"` |
| `Workflow.description` | no | `String?` | `max(80)` | `"Daily headline check"` |
| `Workflow.status` | yes | `String` | `"DRAFT"` or `"PUBLISHED"` | `"DRAFT"` |
| `Workflow.definition` | yes | `String` (JSON) | `{ nodes: AppNode[], edges: Edge[] }` | `'{"nodes":[...],"edges":[...]}'` |
| `Workflow.executionPlan` | no | `String?` (JSON) | `Array<{ phase: number, nodes: string[] }>` | `'[{"phase":1,"nodes":["node-launch"]}]'` |

## 5. Business rules
- **R1:** Every valid workflow must contain an entry-point task (`LAUNCH_BROWSER`).
- **R2:** A node can be planned only after all incoming source nodes are planned.
- **R3:** Required inputs must either have a user-entered value or an incoming edge matching `targetHandle`.
- **R4:** Publishing requires a valid plan (`flowToExecutionPlan` returns no error); unpublishing resets `executionPlan` to `null`.
- **R5:** A user can read and change only their own workflows.

## 6. Acceptance criteria (Given / When / Then)
- **AC1** (R1): Given `nodes` has no `LAUNCH_BROWSER` entry point, when `flowToExecutionPlan(nodes, edges)` runs, then it returns `{ error: { type: "NO_ENTRY_POINT" } }`.
- **AC2** (R3): Given a required input is empty and unconnected, when `flowToExecutionPlan` runs, then it returns `{ error: { type: "INVALID_INPUTS", invalidElements: [...] } }`.
- **AC3** (R2): Given `Launch → PageToHtml → ExtractText`, when `flowToExecutionPlan` runs, then it returns 3 phases numbered `1, 2, 3` in topological order.
- **AC4** (R5): When a workflow is duplicated or updated, the system shall scope the Prisma query by `userId`.
- **AC5** (R4): Given a draft whose plan is not valid, when `publishWorkflow` runs, then it throws `"Workflow is not valid"` and the workflow stays a draft. Given a valid draft, then it is saved as `"PUBLISHED"` with its plan.

## 7. Technical requirements & constraints
- Every `TaskType` must appear in both `TaskRegistry` and `ExecutorRegistry`.
- `flowToExecutionPlan` must stay pure (no DB/browser imports) so it runs in both UI validation and `evals/run_evals.ts`.
- Mobile editor UI is intentionally not optimized.

## 8. Out of scope
- Real-time multi-user canvas collaboration, workflow versioning/diff UI, sub-workflows, or loop/branching control-flow nodes.
