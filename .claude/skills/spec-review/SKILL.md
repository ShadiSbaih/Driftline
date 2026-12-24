---
name: spec-review
description: Audit a Driftline feature spec under specs/ against the 6 required components, EARS phrasing, measurability, Out of scope, and parity with actual source code. Invoke explicitly with /spec-review <spec-path>.
---

# Skill: `/spec-review`

## Input (Parameters)

- `specPath`: e.g. `specs/004-ai-data-extraction.md`

## Logic (Execution Steps)

1. Read `specPath` and its paired test sheet (`tests/tests-NNN.md`).
2. Verify all 6 core components + key additions exist:
   - North Star (measurable numbers, not vague words like "fast" or "clean")
   - Users (role, device, language, auth/permissions)
   - User stories (action + implicit CRUD/workflow)
   - Data fields (name, required, type, rules, example)
   - Business rules (distinct from AI/agent instructions)
   - Acceptance criteria (`Given / When / Then`)
   - Technical constraints & Technical requirements
   - Out of scope
3. Check the code files referenced by the spec. Flag every mismatch (**do not edit code or guess** — report both file paths).
4. Flag vague/untestable wording (e.g., "fast", "secure", "user-friendly", "good code").
5. Confirm spec length stays concise (target ≤ 2 pages / ~150 lines).

## Output

Fixed report format:
- **Completeness checklist** (PASS / MISSING per component)
- **Measurability & ambiguity findings** (quoted line + concrete rewrite suggestion)
- **Code parity findings** (spec line vs code file path:line)
- **Verdict**: `READY` | `NEEDS_REVISION`

## Validators

### General Validator
- Every finding cites a specific section or file path.
- Never proposes features silently — lists them under "Suggested Additions".

### Technical Validator
- Spec path exists under `specs/`.
- Referenced source files verified to exist on disk.
