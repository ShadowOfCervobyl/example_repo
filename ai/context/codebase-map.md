# Codebase Map — AI Navigation Reference

> This file gives AI agents a compact navigation map of the project.
> Keep this in sync with the actual directory structure.
> AI agents should load this file at the start of every session.

---

## Directory Overview

```
example_repo/
│
├── CLAUDE.md               ← AI session memory (start here)
├── AGENTS.md               ← Rules for AI agents
├── .cursor/rules/          ← Cursor IDE rules (auto-loaded)
│   ├── project.mdc         ← Tech stack + coding conventions
│   └── design.mdc          ← UI + design system rules
├── .windsurfrules          ← Windsurf IDE rules
│
├── docs/                   ← Meta documentation (for humans)
│   ├── vibe-coding-guide.md
│   ├── anthropic-resources.md
│   ├── ai-tools-comparison.md
│   └── glossary.md
│
├── product/                ← WHAT we build and WHY
│   ├── PRD.md              ← Product requirements (read before building features)
│   ├── roadmap.md          ← Now/Next/Later priorities
│   ├── user-personas.md    ← Who we build for (reference for UX decisions)
│   ├── user-stories.md     ← Feature backlog with acceptance criteria
│   ├── competitive-analysis.md
│   ├── metrics.md          ← KPIs and analytics events
│   └── decisions/          ← Product Decision Logs (PDL-XXX)
│
├── design/                 ← HOW it looks and feels
│   ├── design-brief.md     ← Brand personality & visual direction
│   ├── design-system.md    ← Component taxonomy & accessibility
│   ├── tokens/
│   │   ├── tokens.json     ← Design tokens (W3C DTCG format) ← AI: read this for UI work
│   │   └── README.md       ← How to use tokens in code
│   ├── color-palette.md    ← Light + dark color system
│   ├── typography.md       ← Font system
│   ├── component-library.md ← Component inventory & status
│   ├── figma-guide.md      ← Figma workflow
│   ├── ux-flows/           ← User flow diagrams
│   ├── accessibility.md    ← WCAG 2.2 AA requirements ← read before shipping UI
│   └── ai-design-workflow.md ← Vibe design process
│
├── src/                    ← Source code
│   ├── app/                ← Next.js App Router (pages, layouts, loading, error states)
│   ├── components/         ← UI components (atomic design)
│   │   └── [feature]/      ← Feature-grouped components
│   ├── lib/                ← Pure utilities (no side effects)
│   ├── hooks/              ← Custom React hooks
│   ├── styles/             ← globals.css + token CSS custom properties
│   ├── types/              ← Shared TypeScript types
│   └── config/             ← Feature flags, app constants
│
├── tech/                   ← Technical architecture
│   ├── tech-stack.md       ← Every technology, versioned & reasoned ← AI: read for context
│   ├── architecture.md     ← System design & diagrams
│   ├── api-spec.md         ← API contracts
│   ├── data-model.md       ← Entity relationships
│   ├── security.md         ← Security rules ← AI: read before writing auth/API code
│   ├── performance.md      ← Performance budgets
│   └── decisions/          ← Architecture Decision Records (ADR-XXX)
│
├── ai/                     ← AI tooling layer
│   ├── prompts/            ← Reusable prompt templates
│   ├── context/            ← Additional context for agents (this file)
│   ├── agents/             ← Step-by-step agent workflows
│   └── mcp/                ← MCP server configuration
│
├── tests/                  ← Test suite
│   ├── unit/               ← Vitest unit tests
│   ├── integration/        ← API & DB tests
│   ├── e2e/                ← Playwright end-to-end tests
│   └── accessibility/      ← axe-core a11y tests
│
├── .github/
│   ├── workflows/          ← GitHub Actions CI/CD
│   └── pull_request_template.md
│
└── scripts/                ← Developer utility scripts
```

---

## Key Files for Common Tasks

| Task | Files to load |
|------|--------------|
| Writing a new component | `CLAUDE.md`, `design/tokens/tokens.json`, `.cursor/rules/design.mdc` |
| Building a new API route | `CLAUDE.md`, `tech/api-spec.md`, `tech/security.md` |
| Writing tests | `CLAUDE.md`, `tests/README.md` |
| UI accessibility review | `design/accessibility.md`, `design/tokens/tokens.json` |
| Understanding the product | `product/PRD.md`, `product/user-personas.md` |
| Architecture decisions | `tech/architecture.md`, `tech/decisions/` |
| Debugging | `ai/context/gotchas.md`, relevant source file |
