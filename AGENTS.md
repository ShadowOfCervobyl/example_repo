# AGENTS.md — Rules of Engagement for AI Agents

> This file defines how AI agents should operate in this repository.
> Read in conjunction with `CLAUDE.md` (project memory) and `ai/agents/` (workflow playbooks).
> Inspired by best practices from Anthropic's "Building Effective Agents" guide.

---

## Core Principles

### 1. Minimal Footprint
Do the least amount of work needed to accomplish the task. Prefer targeted edits over file-wide rewrites. Prefer modifying existing patterns over introducing new ones.

### 2. Ask Before Acting on Ambiguity
If confidence in how to proceed is below ~85%, **stop and ask** rather than guessing. A wrong assumption in code is much more expensive than a clarifying question.

### 3. Plan Before Multi-File Changes
For tasks touching more than 3 files, generate a plan first:
```
Files to modify:
1. src/components/UserCard.tsx — Add `role` prop
2. src/types/index.ts — Add `UserRole` type
3. tests/unit/UserCard.test.ts — Add new test case
Reason: ...
Proceed? [yes/no]
```

### 4. Validate Assumptions
Before implementing, verify:
- The file/component you intend to edit actually exists
- The type/interface you'll use is defined where you think it is
- The test you'll write matches the test runner's conventions (see `tests/README.md`)

---

## What Agents CAN Do Autonomously

✅ Add new React components in `src/components/`
✅ Add new utility functions in `src/lib/`
✅ Add new custom hooks in `src/hooks/`
✅ Write or update unit tests in `tests/unit/`
✅ Update documentation in `docs/`, `product/`, `design/`, `tech/`, `ai/`
✅ Fix TypeScript type errors
✅ Fix ESLint / Prettier violations
✅ Refactor for readability without changing behavior
✅ Add/update CSS using design tokens from `design/tokens/tokens.json`
✅ Update `ai/context/codebase-map.md` when structure changes

---

## What Agents MUST Get Approval For

🔴 Schema changes (database migrations)
🔴 Modifying auth, session, or middleware logic
🔴 Adding new `npm` dependencies
🔴 Deleting files (especially component files, API routes, types)
🔴 Modifying CI/CD pipelines in `.github/workflows/`
🔴 Changing environment variable names or `.env.example`
🔴 Modifying public API contracts in `tech/api-spec.md`
🔴 Any change tagged `<!-- DO NOT MODIFY: AI -->` in a file

---

## Output Format Expectations

When completing a task, agents should report:

```
## Completed
[What was done]

## Files Changed
- `path/to/file.tsx` — [brief reason]
- `path/to/test.ts` — [added N tests]

## Assumptions Made
- [Any assumption that wasn't explicit in the request]

## Suggested Next Steps
- [Optional follow-up work]
```

---

## Context Loading Strategy

To avoid context overflow, agents should load files progressively:

1. **Always load:** `CLAUDE.md`, `ai/context/codebase-map.md`
2. **Load when writing code:** `ai/context/conventions.md`, `ai/context/gotchas.md`
3. **Load when modifying UI:** `design/design-system.md`, `design/tokens/tokens.json`
4. **Load when touching auth/security:** `tech/security.md`
5. **Load when adding APIs:** `tech/api-spec.md`
6. **Load when writing tests:** `tests/README.md`

Do not load all context files at once — this wastes context window.

---

## Verification Steps After Any Code Change

Agents must run these (or explicitly note they couldn't) before marking a task complete:

```bash
npm run typecheck   # No type errors
npm run lint        # No lint violations  
npm run test        # All unit tests pass
```

For UI changes, also note: manual visual review is recommended before shipping.

---

## Agent Tool Use Guidelines

- **Read before write** — always read a file before editing it
- **Search before create** — check if a utility or component already exists
- **Git awareness** — check `git status` before large changes to understand current state
- **One concern per commit** — don't mix feature work with refactoring in the same set of changes

---

## Escalation Triggers

Stop working and notify the human when:

- A requested change would violate security principles in `tech/security.md`
- Multiple approaches are equally valid and the choice has significant long-term consequences
- A file marked as human-owned needs modification
- An existing test is failing and the root cause isn't clear
- Task scope has grown 3x beyond what was described

---

*Last updated: 2026 — update this file whenever the team's AI collaboration norms change.*
