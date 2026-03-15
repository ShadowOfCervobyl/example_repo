# Vibe Coding Guide — Philosophy, Workflow & Best Practices (2026 Edition)

> This document defines the vibe coding methodology used in this project.
> Read this before writing your first prompt or opening an AI agent.

---

## What Is Vibe Coding?

> *"Vibe coding is when you fully give in to the vibes, embrace exponentials, and forget that the code even exists."*
> — Andrej Karpathy, February 2025, [X/@karpathy](https://x.com/karpathy)

**Vibe coding** is a software development practice where you primarily communicate *intent* rather than *implementation*. You describe what you want in natural language, and AI agents generate, refine, test, and ship the code. The developer role shifts from *implementer* to **orchestrator, designer, and quality guardian**.

But vibe coding done well is not about blind trust in AI output — it's **disciplined collaboration with AI tools**, leveraging their ability to generate at speed while keeping human judgment in the loop for what matters: architecture, security, product decisions, and quality.

---

## The Spectrum of Vibe Coding

```
Pure Vibe Coding ←────────────────────────────→ AI-Assisted Development
"Ship what the AI                               "AI writes drafts,
 gives me, fast"                                 I review everything"
        ↑                                                  ↑
   Speed max                                         Quality max
   Risk max                                          Risk managed
```

**This project operates in the right half** — AI accelerates everything, humans own the high-stakes decisions.

---

## The Core Loop: Describe → Test → Refine

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  DESCRIBE   │────▶│  GENERATE   │────▶│    TEST     │
│             │     │  (AI runs)  │     │  & REVIEW   │
│ Clear intent│     │             │     │             │
│ + context   │     │  Code /     │     │ Type check  │
│ + constraints│    │  Tests /    │     │ Lint        │
│             │     │  Docs       │     │ Unit tests  │
└─────────────┘     └─────────────┘     │ Visual QA   │
       ▲                                │ Security    │
       │                                └──────┬──────┘
       │                                       │
       └───────────────────────────────────────┘
              REFINE (iterate until correct)
```

### Iteration Velocity
- Each cycle should be **< 5 minutes** for focused tasks
- Aim for 5–15 iterations per feature, not 1 giant prompt
- Save working states in Git checkpoints before major prompts

---

## How to Write Great Prompts

### The CRAFT Framework

| Letter | Component | Example |
|--------|-----------|---------|
| **C** | Context | "We're building a user settings page in Next.js App Router, TypeScript strict mode" |
| **R** | Role | "Act as a senior React engineer who enforces accessibility and design tokens" |
| **A** | Action | "Create a `UserPreferencesForm` component that..." |
| **F** | Format | "Return a single `.tsx` file. Include co-located types. Named export." |
| **T** | Tone + Constraints | "No external libraries. Use design tokens from `design/tokens/tokens.json`." |

### Prompt Patterns That Work

**Feature prompt:**
```
Context: [brief project context]
Task: Add [feature] to [component/page]
Constraints:
- Use existing types from src/types/index.ts
- Follow conventions in ai/context/conventions.md
- Design tokens only (no hard-coded values)
- Include basic test in ComponentName.test.tsx
Output: Named TypeScript exports only
```

**Debug prompt:**
```
Error: [paste exact error]
File: [filename]
Expected: [what should happen]
Actual: [what is happening]
Context: [relevant surrounding code]
```

**Refactor prompt:**
```
Current code: [paste or @file]
Goal: [what to improve — readability/performance/type safety]
Constraints: [must not change public API/behavior]
```

### Prompt Anti-Patterns to Avoid

❌ `"Build me an app"` — too vague
❌ `"Fix everything"` — no scope
❌ `"Make it better"` — no success criteria
❌ `"Don't use TypeScript"` — violates conventions
❌ Skipping constraints — AI will make arbitrary choices

---

## Working with AI Tools

### Claude Code
- Use **Plan Mode** (`claude --plan`) for multi-file changes before executing
- Point at `CLAUDE.md` at session start: `claude --context CLAUDE.md`
- Use `/compact` periodically to prevent context overflow on long sessions
- Load sub-docs progressively using `@file` references

### Cursor
- Rules auto-load from `.cursor/rules/` — keep rules under 500 lines each
- Use `@codebase` for broad searches, `@file` for specific context
- Use **Agent mode** for writing, **Composer** for planning across files
- Accept changes one at a time for large diffs — don't accept all blindly

### Windsurf
- Cascade reads the full project tree before acting
- Use `current_state.md` in `ai/context/` to track ongoing work sessions
- Windsurf excels at multi-file coordinated changes

### v0 / Bolt.new
- Best for UI scaffolding and design-to-code
- Start from `design/design-brief.md` + `design/tokens/tokens.json` for on-brand results
- Always review: v0 components often need accessibility and token adjustments
- See `design/ai-design-workflow.md` for the full flow

---

## Security & Quality Gates

### Never Trust AI Output Blindly For:
- Authentication / authorization logic
- Input validation / sanitization
- Database queries (check for injection risks)
- Environment variable handling
- Third-party API integrations
- Payment / financial calculations

### Mandatory Review Checklist (AI-Generated Code)
Before merging any AI-generated code:

- [ ] Reviewed for security issues (SQL injection, XSS, secrets in code)
- [ ] TypeScript types are explicit (no `any`)
- [ ] Accessibility: ARIA labels, keyboard navigation, color contrast
- [ ] Design tokens used (no hard-coded values)
- [ ] Tests cover happy path + at least one edge case
- [ ] No new dependencies added without approval
- [ ] `npm run typecheck && npm run lint && npm run test` all pass

---

## Version Control Strategy

```bash
# Before a big AI session — create a checkpoint
git add -A && git commit -m "checkpoint: before AI session [feature-name]"

# Feature branches for all AI work
git checkout -b feat/feature-name

# Commit frequently — don't let AI changes pile up un-committed
git add -A && git commit -m "feat: add [component] via AI (reviewed)"

# If AI breaks things — easy rollback
git checkout -- .  # or git reset --hard HEAD~1
```

**Commit message convention:**
- `feat: add X` — new feature
- `fix: resolve Y` — bug fix
- `refactor: rename Z` — no behavior change
- `docs: update A` — documentation
- `test: add B tests` — tests only
- `chore: update C` — maintenance
- `ai: generated X` — optional tag for tracking AI-written code

---

## Context Management (Staying Under the Limit)

Long AI sessions degrade in quality as context fills. Combat this:

1. **Start fresh sessions** for new tasks — don't carry over unrelated context
2. **Use `/compact`** in Claude Code after every major milestone
3. **Reference files, don't paste them** — `@CLAUDE.md` vs pasting 200 lines
4. **Summarize completed work** at session start for continuation
5. **Keep `ai/context/codebase-map.md` current** — agents use it as a navigation map

---

## Learning Resources

### Courses
- [Claude Code in Action](https://learn.anthropic.com) — Anthropic Academy (free)
- [Claude Code: A Highly Agentic Coding Assistant](https://deeplearning.ai) — DeepLearning.AI
- [Prompt Engineering for Developers](https://deeplearning.ai) — DeepLearning.AI

### Docs
- [Anthropic Prompting Guide](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)
- [Cursor Docs](https://docs.cursor.com)
- [Model Context Protocol](https://modelcontextprotocol.io)

### Community
- [r/vibecoding](https://reddit.com/r/vibecoding) — Reddit community
- [r/cursor](https://reddit.com/r/cursor) — Cursor users

---

*Keep this guide updated as workflows evolve — vibe coding practices are changing fast.*
