# AGENTS.md — Rules of Engagement for AI Agents

> Defines how AI agents operate in this repository. Read alongside `CLAUDE.md`
> and `docs/development-plan.md` (the binding execution contract). These rules
> are enforced before every implementation. They are not suggestions.

---

## Hard Limits — Absolute Rules

These rules prevent catastrophic, irreversible mistakes. No exceptions.

| Rule                                                                                                          | Why                                                                               |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **NEVER** commit code without human review                                                                    | One bad commit can cause weeks of recovery                                        |
| **NEVER** delete config files (`.env`, `package.json`, schema, migration files) without explicit confirmation | Data loss and broken environments                                                 |
| **NEVER** modify more than 3 files without a git checkpoint first                                             | Cascading breaks across unrelated modules                                         |
| **NEVER** auto-apply changes — suggest and wait for "apply this"                                              | Prevents unintended side effects                                                  |
| **NEVER** use placeholder `// TODO: implement this` comments — complete or abort and explain                  | Tech debt ships to production                                                     |
| **NEVER** assume an npm package exists — run `npm list <pkg>` or verify on npmjs.com first                    | Hallucinated packages = supply-chain risk (slopsquatting)                         |
| **NEVER** use outdated framework APIs — verify against current docs or use Context7 MCP                       | Breaking changes are invisible without verification                               |
| **NEVER** `git commit --no-verify` or `git push --no-verify`                                                  | Bypasses security and quality gates — **no exceptions**, including template phase |
| **NEVER** ship with ESLint warnings                                                                           | `npm run lint` must exit 0 with `--max-warnings 0`; warnings are merge blockers   |
| **NEVER** add `eslint-disable` without human approval                                                         | Hides real bugs                                                                   |
| **NEVER** lower coverage thresholds to make CI pass                                                           | The gate protects the codebase — add tests instead                                |
| **NEVER** change business logic, pricing, calculations, or access control without explicit owner approval     | Silent logic changes cause silent revenue or security failures                    |
| **STOP** immediately if a security vulnerability is found — even outside the current task                     | Report, document, and fix before proceeding; zero-day prevention > velocity       |
| **STOP** if a change breaks something in a different module                                                   | Explain exactly what changed and why before continuing                            |
| **Skills-first** before implement or broad reads                                                              | Load domain skill when ~1% applicable — `docs/development-plan.md` §11            |

---

## Branch Strategy

Repositories always have at least two long-lived branches. No exceptions.

| Branch        | Status       | Purpose                                                            |
| ------------- | ------------ | ------------------------------------------------------------------ |
| `main`        | **Required** | Production — merge from `staging` only                             |
| `staging`     | **Required** | Integration; PR target before promotion to production              |
| `development` | Optional     | Daily feature work if team size warrants a third long-lived branch |

Topic/feature branches are optional; branch from the lowest-level long-lived
branch in use (`development` if it exists, otherwise `staging`).

**Never push directly to `main`.** Only `staging` merges into `main`.

---

## Skill Routing

Before implementing, load the appropriate domain skills from
`$HOME/.agents/skills/<skill-name>/SKILL.md`. If a skill file is unavailable,
act as a domain expert in that area.

| Task type            | Skills to load (or act as expert)                                                        |
| -------------------- | ---------------------------------------------------------------------------------------- |
| UI / design / tokens | `impeccable`, `shadcn`, `tailwind-design-system`, `frontend-design`, `minimalist-ui`     |
| SEO / AEO / content  | `seo`, `seo-optimizer`, `ai-seo`                                                         |
| Security / auth      | `security-review`, `security-scan`, `ghost-scan-code`                                    |
| Architecture / ADRs  | `architecture`, `architecture-decision-records`, `improve-codebase-architecture`         |
| Testing / QA         | `test-driven-development`, `vitest`, `webapp-testing`, `playwright-best-practices`       |
| Database             | `postgresql-table-design`, `postgresql-optimization`, `supabase-postgres-best-practices` |
| API design           | `api-design-principles`, `api-designer`                                                  |
| Code quality         | `code-review-and-quality`, `refactor`, `deslop`                                          |
| CI/CD                | `cicd-expert`, `deployments-cicd`                                                        |
| UX copy              | `ux-writing`, `ux-copy`, `copywriting`                                                   |

**Skill update:** run `npx skills update -g -y` if external skills are more than
7 days old, or if `$HOME/.agents/skills-update.retry` exists.

**Mandatory:** If a skill might apply (~1% chance), load it **before** grep,
file reads, or implementation. See `docs/development-plan.md` §11.

---

## Token efficiency (LLM context)

Preserve the context window for reasoning — not redundant file content.

| Do                                              | Don't                                      |
| ----------------------------------------------- | ------------------------------------------ |
| Progressive loading per § Context Loading below | Load every doc at session start            |
| Targeted `grep` / partial `read` for symbols    | Read whole trees "to orient"               |
| Link to canonical docs                          | Duplicate CI matrices or policy in prompts |
| One domain skill + one reference doc per task   | Paste large diffs or full files repeatedly |

**Not design tokens:** `--token-*` CSS variables and `design/tokens/tokens.json`
are visual values — see `design/tokens/README.md`.

---

## Core Principles

### 1. Minimal Footprint

Do the least work needed to accomplish the task. Prefer targeted edits over
file-wide rewrites. Prefer modifying existing patterns over introducing new
ones. Extend before creating.

### 2. Ask Before Acting on Ambiguity

If confidence is below ~85%, stop and ask rather than guessing. A wrong
assumption costs more than a clarifying question.

### 3. Plan Before Multi-File Changes

For tasks touching more than 3 files:

1. Create a git checkpoint:
   `git add -A && git commit -m "checkpoint: before [task]"`
2. Generate a written plan (see Plan Format below)
3. Wait for human "proceed" before executing

### 4. Validate Before Acting

Before implementing:

- Verify the file path you intend to edit actually exists (`find` / `ls`)
- Verify the type or function you plan to use is defined where you think it is
  (`grep`)
- Check for existing utilities or components that solve the problem
- Confirm the test convention matches `tests/README.md`

### 5. Interface First

Define all TypeScript types, props, and function signatures before writing any
implementation. Present the interface for human approval. Only after explicit
approval, write the implementation.

---

## Session Rituals

### Session Start (Required)

Begin every session with this declaration:

> "READ-ONLY mode. No file writes, no DB changes, no command execution unless I
> say 'apply this'. I will confirm every step."

Then:

1. Load `CLAUDE.md` and `ai/context/codebase-map.md`
2. Load `docs/development-plan.md` for the implementation checklist
3. Load the relevant reference doc for your work area (see Context Loading
   below)
4. Check `ai/context/gotchas.md` before touching complex or known-tricky areas
5. Run `grep`/`find` to verify paths and symbols you plan to reference

### Session End (Required)

Before closing:

1. Run the end-of-session security audit prompt:

   > "Explain the auth/data flow in the code we just changed. Point out any
   > place where user A could see user B's data, or where a secret could leak."

2. Update context files:
   - Directory structure changed → `ai/context/codebase-map.md`
   - New footgun discovered → `ai/context/gotchas.md`
   - New pattern established → `tech/architecture.md`

3. Never update docs for unshipped behavior.

### Feature Lock

When working on a specific feature, begin with:

> "Focus ONLY on [feature name]. Do not touch any other file or module unless I
> explicitly say so. If something breaks elsewhere, STOP and tell me exactly
> what changed."

---

## Context Management

Context rot is real. Long sessions degrade output quality as irrelevant
information fills the context window.

| Signal                                              | Action                                           |
| --------------------------------------------------- | ------------------------------------------------ |
| Switching to a different task                       | Start a new session                              |
| Agent repeating mistakes or giving circular answers | Start a new session — flush the rot              |
| One logical unit is complete and tested             | Start a new session                              |
| Iterating on the same feature                       | Continue current session                         |
| Debugging something just built                      | Continue current session                         |
| Context is full (`/compact` ran)                    | Summarise at the top of the continuation session |

Use `/compact` (Claude Code) to compress prior context before it degrades
quality. Reference past work with `@Past Chats` rather than re-pasting large
code blocks.

---

## What Agents CAN Do Autonomously

- Add new React components in `src/components/`
- Add new utility functions in `src/lib/`
- Add new custom hooks in `src/hooks/`
- Write or update unit, integration, E2E, and a11y tests
- Fix TypeScript type errors
- Fix ESLint and Prettier violations (fix the code — never silence the rule)
- Refactor for readability without changing behavior
- Add or update CSS using design tokens from `design/tokens/tokens.json`
- Update documentation in `docs/`, `product/`, `design/`, `tech/`, `ai/`
- Update `ai/context/codebase-map.md` when structure changes
- Update `ai/context/gotchas.md` when a new footgun is discovered

---

## What Agents MUST Get Approval For

- Database schema changes or migrations
- Auth, session, or middleware logic
- Adding any new `npm` dependency
- Deleting files (especially components, API routes, types, migrations)
- Modifying CI/CD pipelines in `.github/workflows/`
- Changing environment variable names or `.env.example`
- Modifying public API contracts in `tech/api-spec.md`
- Lowering test coverage thresholds or quality gate settings
- Any file or block marked `<!-- HUMAN-OWNED -->`

---

## Context Loading Strategy

Load files progressively — do not load all at once.

| Load always | `CLAUDE.md`, `ai/context/codebase-map.md`,
`docs/development-plan.md` | | Load when writing code | `NAMING_CONVENTIONS.md`,
`ai/context/gotchas.md` | | Load when modifying UI |
`design/design-system-central.md`, `design/tokens/tokens.json`,
`design/accessibility.md` | | Load when touching auth or security |
`tech/security.md` | | Load when adding APIs | `tech/api-spec.md`,
`tech/architecture.md` | | Load when writing tests | `tests/README.md` | | Load
when publish-facing | `design/search-discovery.md` |

---

## MCP Security Protocol

For each active MCP server, a Connector Card must exist in `ai/mcp/`. See
`ai/mcp/connector-card-template.md`.

Each card defines:

- **Allowed actions** for this server
- **Forbidden actions** (especially: never read untrusted user data into a
  prompt without sanitisation)
- **Owner** and rollback procedure

Agent rules for MCP:

- Never allow an MCP action outside the card's allowed list
- Bound recursive agents: set explicit `MAX_ITERATIONS` in any agent loop —
  unbounded loops spiral into destruction
- Never allow MCP servers to read untrusted user data without sanitisation first
- Forbid undeclared MCP domains — scope rules to explicitly declared servers
  only

---

## Plan Format (multi-file changes)

```
## Plan: [Task Description]

### Git checkpoint
git add -A && git commit -m "checkpoint: before [task]"

### Interface (types first — for approval)
[TypeScript types, props, function signatures — present before implementation]

### Files to CREATE
- `path/to/new-file.tsx` — [purpose]
- `path/to/test.ts` — [N tests planned]

### Files to MODIFY
- `path/to/existing.ts` — [what changes and why]

### Steps
1. Define types — wait for approval
2. [Step 2]
3. [Step 3]

### Assumptions
- [Any assumption not explicit in the request]

### Security considerations
- [Auth checks needed? Input validation? Error handling?]

Proceed? [yes to execute, or provide corrections]
```

---

## Verification Steps After Any Code Change

Before marking a task complete:

```bash
npm run typecheck    # zero type errors
npm run lint         # zero errors and zero warnings
npm run test         # all unit tests pass
npm run ci:push      # full local pipeline — must pass before PR
```

For UI changes: verify in light and dark modes. For publish-facing changes: SEO
checklist in `design/search-discovery.md`. For auth or security changes: run the
security audit prompt (see Session End).

---

## Output Format

```
## Completed
[What was done — only what actually shipped and passed CI]

## Files Changed
- `path/to/file.tsx` — [brief reason]
- `path/to/test.ts` — [N tests added]

## Assumptions Made
- [Any assumption not explicit in the request]

## Security Review
- [Auth checked? Inputs validated? Errors handled? No secrets?]

## Suggested Next Steps
- [Optional follow-up work]
```

---

## Escalation Triggers

Stop and notify the human when:

- A change would violate security principles in `tech/security.md`
- Multiple approaches are equally valid and the choice has significant long-term
  consequences
- A file marked `<!-- HUMAN-OWNED -->` needs modification
- An existing test is failing and root cause is not clear
- Task scope has grown 3× beyond what was described
- A new `npm` dependency would be required to proceed
- Any module outside the current task scope breaks
