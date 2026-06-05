# Vibe Coding — AI-Assisted Development Guide

> Defines the AI-assisted development methodology for this project. Read before
> writing your first prompt or opening an AI agent session. Keep updated as
> practices evolve.

---

## The Core Mental Model

**You are the architect. The AI is the contractor.**

You define the blueprint, boundaries, and acceptance criteria. The agent
executes. The moment you let the agent define scope, you have lost control.
Every guardrail in this project enforces this boundary.

---

## What Is Vibe Coding?

> _"Vibe coding is when you fully give in to the vibes, embrace exponentials,
> and forget that the code even exists."_ — Andrej Karpathy

**Vibe coding** is a development practice where you communicate _intent_ rather
than _implementation_. You describe what you want in natural language, and AI
agents generate, refine, test, and ship the code. The developer role shifts from
_implementer_ to **orchestrator, designer, and quality guardian**.

Done well, this is **disciplined collaboration**, not blind trust. AI
accelerates everything; humans own the high-stakes decisions: architecture,
security, product direction, and quality.

---

## The Spectrum

```
Pure Vibe Coding ◄──────────────────────────► Disciplined AI Collaboration
"Ship what the AI gives me"              "AI writes drafts, I own quality"
Speed max / Risk max                     Speed high / Risk managed
```

This project operates firmly on the right side.

---

## Planning Before Prompting

The single highest-leverage investment is planning before prompting. Experienced
developers who plan before generating code consistently produce better outcomes.

### Data structure first

Define schema, entities, and relationships before UI. Architecture is
near-impossible to restructure after a polished UI is built.

### Wireframe before prompting

Sketch the layout before generating UI code. Export from Excalidraw or Figma and
tell the agent: **"follow this layout exactly."** Without a reference, AI
defaults to generic SaaS template patterns.

### Proposal format (every non-trivial feature)

Create three artifacts before implementation:

1. `proposal.md` — what it is, why, scope, non-scope
2. `design.md` — wireframe reference, token plan, copy, component plan
3. `tasks.md` — step-by-step breakdown, one task per focused prompt

### Interface first

Define TypeScript types and function signatures, present for human approval,
then implement. Never write implementation before the interface is approved.

### Break it down

Never start with "build the whole thing." Break work into: screens → features →
logic → tests

---

## The Core Loop: Describe → Generate → Test → Refine

```
┌────────────┐     ┌────────────┐     ┌──────────────────┐
│  DESCRIBE  │────▶│  GENERATE  │────▶│  TEST AND REVIEW  │
│            │     │            │     │                   │
│ Intent     │     │ Code /     │     │ typecheck         │
│ + context  │     │ Tests /    │     │ lint              │
│ + interface│     │ Docs       │     │ unit tests        │
│ + copy     │     │            │     │ security audit    │
│            │     │            │     │ visual QA         │
└────────────┘     └────────────┘     └─────────┬─────────┘
      ▲                                          │
      └──────────────────────────────────────────┘
                         REFINE
```

- Each cycle: under 5 minutes for focused tasks
- 5–15 iterations per feature, not one giant prompt
- Git checkpoint before every session:
  `git add -A && git commit -m "checkpoint: before [task]"`

---

## Session Rituals

### Session Start

Begin every session with this declaration:

> "READ-ONLY mode. No file writes, no DB changes, no command execution unless I
> say 'apply this'. Confirm every step. If I say freeze, lock everything."

Then load: `CLAUDE.md` → `docs/development-plan.md` →
`ai/context/codebase-map.md` → `ai/context/gotchas.md`

### Feature Lock

When working on a specific feature:

> "Focus ONLY on [feature name]. Do not touch any other file or module unless I
> explicitly say so. If something breaks elsewhere, STOP and tell me exactly
> what changed."

### End-of-Session Security Check

After any session touching auth, data, or APIs:

> "Explain the entire auth/data flow in the code we changed. Point out any place
> where user A can see user B's data, or where a secret could leak."

If an issue is found: STOP and report before closing.

---

## Context Management — Avoiding Context Rot

Long sessions degrade in quality as the context window fills with noise. Context
rot causes agents to drift, repeat mistakes, or break unrelated things.

**Full signal/action table:** `AGENTS.md` § Context Management.

In brief: start a new session when switching tasks, when an agent is repeating
mistakes, or when a logical unit is complete. Continue the current session when
iterating on the same feature or debugging something just built.

Use `/compact` (Claude Code) to compress prior context before it degrades
quality.

---

## How to Write Great Prompts

### The CRAFT Framework

| Letter | Component   | Example                                                                                |
| ------ | ----------- | -------------------------------------------------------------------------------------- |
| **C**  | Context     | "Next.js App Router, TypeScript strict, design tokens from design/tokens/tokens.json"  |
| **R**  | Role        | "Act as a security-aware senior engineer who enforces accessibility and design tokens" |
| **A**  | Action      | "Create a `UserPreferencesForm` component that..."                                     |
| **F**  | Format      | "Named TypeScript export. Co-located types. Include test file."                        |
| **T**  | Constraints | "No external libraries. shadcn/UI primitives only. No hex colors."                     |

### Prompt Patterns That Work

**Feature prompt:**

```
Context: [project context — reference CLAUDE.md + wireframe]
Interface: [TypeScript types for approval — wait before implementing]
Task: Add [feature] to [component/page]
Constraints:
- Design tokens only (no hard-coded values)
- shadcn/UI primitives from src/components/ui/
- Named exports only
- Include co-located tests (≥ 1 happy + 2 edge cases)
Copy: [define all strings: CTA, empty state, errors, success]
Security: [auth required? Zod validation on which inputs?]
Output: present interface for approval first
```

**Debug prompt:**

```
Error: [exact error message]
File: [filename:line]
Expected: [what should happen]
Actual: [what is happening]
Context: [relevant code or doc link]
```

### Anti-Patterns

- "Build me the whole app" — no scope
- "Fix everything" — no success criteria
- "Make it better" — no definition of better
- Starting without a wireframe or layout reference
- Skipping copy definitions — AI will use placeholder text that ships

---

## Security and Quality Gates

### Never trust AI output for:

- Authentication and authorisation logic
- RLS policies — AI lies about these; always manually test with two users
- Input validation — review every Zod schema
- Database queries — check for injection vectors
- Environment variable handling
- Payment / webhook logic
- File upload handling

### Mandatory review before merging

- [ ] No hardcoded secrets, tokens, or credentials
- [ ] TypeScript types explicit (no `any`)
- [ ] Accessibility: ARIA, keyboard nav, color contrast, focus management
- [ ] Design tokens throughout (no hard-coded values)
- [ ] Tests cover happy path + at least 2 edge cases
- [ ] No new dependencies added without approval — verify name on npmjs.com
      first
- [ ] `npm run ci:push` passes
- [ ] Security system prompt used for auth/API/data sessions

---

## Version Control Strategy

```bash
# Always checkpoint before a major AI session
git add -A && git commit -m "checkpoint: before [feature-name]"

# Feature branches for all work
git checkout -b feat/FEAT-NNN-feature-name

# Commit frequently — do not let AI changes pile up
git add -p && git commit -m "feat: add [component]"

# FORBIDDEN — no exceptions, including template phase. Fix the hook; never:
# git commit --no-verify
# git push --no-verify
```

---

## Continual Learning

Agents must build and maintain project understanding over time. See
`ai/context/continual-learning.md`.

**Session start:** load `CLAUDE.md` + `docs/development-plan.md` +
`ai/context/codebase-map.md`.

**Session end:** update context files if structure changed, new patterns
established, or new footguns discovered.

**Calibration:** verify paths and symbols against the actual codebase before
acting. If recalled state conflicts with what's in the codebase, trust the
codebase and update the context file.

---

## Working with AI Tools

### Claude Code

- Load `CLAUDE.md` at session start: `claude --context CLAUDE.md`
- Use Plan Mode (`--plan`) for multi-file changes before executing
- Use `/compact` periodically on long sessions
- Load sub-docs progressively with `@file`

### Cursor

- Rules auto-load from `.cursor/rules/`
- Use Agent mode for writing, Composer for cross-file planning
- Accept changes one at a time for large diffs — never "accept all" blindly

---

## Design Anti-Patterns

These patterns cause real failures:

| Anti-pattern                              | Why it fails                                                        |
| ----------------------------------------- | ------------------------------------------------------------------- |
| Copying a Dribbble style without purpose  | Aesthetic mismatch with users' expectations; cognitive dissonance   |
| Letting AI set the first design direction | Defaults to generic SaaS template patterns — always provide a brief |
| Generating UI without a wireframe         | Random, uncontrollable layouts that drift with every prompt         |
| Fixing UI only in code                    | Structural changes become expensive — sketch first                  |
| Hard-coding any color or spacing value    | Creates drift across surfaces; impossible to fix in dark mode       |
| Skipping copy definitions                 | Placeholder text ships; wrong tone ships                            |
| Generating all UI in one giant prompt     | Loss of control, incoherent output                                  |

---

## What Absolutely Must Not Happen

Community-validated anti-patterns that have caused real production failures:

| Anti-pattern                                       | Consequence                                                    |
| -------------------------------------------------- | -------------------------------------------------------------- |
| Hardcoded API keys in any file                     | Leaked keys = drained accounts, breached users                 |
| "Build the whole app in one prompt"                | Incoherent, uncontrollable, unsalvageable code                 |
| No git checkpoint before an agent run              | One bad prompt = weeks of work lost                            |
| Trusting AI on RLS / security                      | AI confidently lies — always manually test                     |
| Skipping design tokens                             | Every screen drifts; impossible to fix at scale                |
| No `MAX_ITERATIONS` on agent loops                 | Recursive agents spiral into unbounded destruction             |
| Changing 10+ files in one agent run                | Cascading breaks across unrelated modules                      |
| Placeholder TODOs in generated code                | Tech debt ships to production                                  |
| Installing packages without npmjs.com verification | Hallucinated package names = slopsquatting / supply chain risk |
| Documenting a feature as "done" before tests pass  | False signals; technical debt accumulates as fact              |

---

## Feature Done Criteria

**Reference:** `docs/development-plan.md` § 15 (Definition of Done) — the
authoritative 14-item checklist.

A feature is not done until code is merged, CI is green, tests pass, coverage is
at or above 80%, and the end-of-session security audit found no open issues.
Documenting a feature as done before all criteria are met is a false signal.

---

## SEO and AEO in AI Sessions

When AI generates publish-facing content, load `design/search-discovery.md`
first. Key rules:

- AI-drafted copy is a starting point — review against brand voice
- Structured data must validate before shipping
- Core Web Vitals targets must be met before a publish-facing PR merges
- AEO: structure content for AI engine discoverability, not just traditional
  crawlers

---

## Learning Resources

- [Anthropic Prompting Guide](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [Cursor Docs](https://docs.cursor.com)
- [Radix UI Primitives](https://www.radix-ui.com)
- [shadcn/UI](https://ui.shadcn.com)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
