# Codebase Map — Agent Navigation Reference

> Compact navigation map for AI agents. Load at the start of every session
> alongside `CLAUDE.md`. Update this file when the directory structure changes.

---

## Directory Overview

```
project-root/
│
├── CLAUDE.md                     ← Session memory (load first)
├── AGENTS.md                     ← Agent rules and escalation triggers
├── NAMING_CONVENTIONS.md         ← Single source of truth for all naming
├── CONTRIBUTING.md               ← Contributor workflow
│
├── docs/
│   ├── development-plan.md       ← REQUIRED before any implementation
│   ├── template-customization.md ← Adopter milestones M0–M6
│   ├── compliance-checklist.md   ← Maintainer/adopter doc audits
│   ├── vibe-coding-guide.md      ← AI-assisted development methodology
│   ├── glossary.md               ← Agent/process terminology
│   ├── runbooks/                 ← Ops stubs (incident-response)
│   └── 00-context/               ← Vision, assumptions, open questions
│
├── product/                      ← WHAT and WHY
│   ├── PRD.md                    ← Product requirements
│   ├── roadmap.md                ← Now/Next/Later priorities
│   ├── user-personas.md          ← Who we build for
│   ├── user-stories.md           ← Feature backlog with acceptance criteria
│   ├── glossary.md               ← Product entity terms (Layer B)
│   ├── metrics.md                ← NSM + Core Events (M-P0 / M-OBS)
│   └── decisions/                ← Product Decision Logs (PDL-XXX)
│
├── design/
│   ├── design-system-central.md  ← Centralized design system (all surfaces)
│   ├── search-discovery.md       ← SEO and AEO reference
│   ├── tokens/
│   │   └── tokens.json           ← Design tokens (W3C DTCG) — AI: read for UI work
│   ├── accessibility.md          ← WCAG 2.2 AA requirements
│   ├── component-library.md      ← Component inventory and status
│   ├── typography.md             ← Type scale
│   ├── color-palette.md          ← Color system
│   └── ux-flows/                 ← User flow diagrams
│
├── src/
│   ├── app/                      ← Next.js routes (thin — no logic)
│   ├── components/[feature]/     ← UI components (atomic design, feature-grouped)
│   ├── lib/
│   │   └── api.ts                ← Typed apiFetch<T> wrapper (uses ApiResponse<T> from types)
│   ├── hooks/                    ← Custom React hooks
│   ├── styles/                   ← globals.css + token CSS custom properties
│   ├── types/                    ← Shared TypeScript types (no imports)
│   └── config/                   ← Feature flags, app constants
│
├── tech/
│   ├── architecture.md           ← System design — AI: read for cross-cutting changes
│   ├── security.md               ← Security program — AI: read before auth/API code
│   ├── api-spec.md               ← API contracts
│   ├── data-model.md             ← Entity relationships
│   ├── tech-stack.md             ← Every dependency, versioned and justified
│   ├── performance.md            ← Performance budgets and Core Web Vitals targets
│   └── decisions/                ← Architecture Decision Records (ADR-XXX)
│
├── ai/
│   ├── context/
│   │   ├── codebase-map.md       ← This file
│   │   ├── gotchas.md            ← Known footguns — read before modifying complex areas
│   │   └── continual-learning.md ← How agents build and maintain understanding
│   ├── agents/                   ← Step-by-step agent workflow definitions
│   ├── prompts/                  ← Reusable prompt templates
│   └── mcp/                      ← Model Context Protocol config
│
├── tests/
│   ├── unit/                     ← Vitest unit tests (prefer co-location with source)
│   ├── integration/              ← API and DB integration tests
│   ├── e2e/                      ← Playwright E2E tests (*.spec.ts)
│   └── accessibility/            ← axe-core a11y tests
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                ← CI: secrets scan + audit + quality + test + build + E2E
│   │   ├── cd-staging.yml        ← CD to staging
│   │   ├── cd-production.yml     ← CD to production
│   │   └── release.yml           ← Release tagging
│   └── pull_request_template.md
│
├── .cursor/rules/                ← Cursor IDE rules (auto-loaded by Cursor)
└── scripts/                      ← Developer utility scripts
```

---

## Key Files by Task

| Task                      | Files to load                                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Any implementation        | `CLAUDE.md`, `docs/development-plan.md`, `ai/context/codebase-map.md`                                                 |
| Writing a component       | `design/design-system-central.md`, `design/tokens/tokens.json`, `design/tokens/README.md`, `.cursor/rules/design.mdc` |
| Building an API route     | `tech/api-spec.md`, `tech/security.md`, `tech/architecture.md`                                                        |
| Auth or session changes   | `tech/security.md`, `tech/architecture.md` — get human approval first                                                 |
| Writing tests             | `tests/README.md`, `docs/development-plan.md` § 9                                                                     |
| Accessibility review      | `design/accessibility.md`, `design/tokens/tokens.json`                                                                |
| Publish-facing changes    | `design/search-discovery.md`                                                                                          |
| Architecture decisions    | `tech/architecture.md`, `tech/decisions/`                                                                             |
| Debugging                 | `ai/context/gotchas.md`, relevant source file                                                                         |
| Understanding the product | `product/prd.md`, `product/personas.md`                                                                               |
| New dependency            | Stop — see `docs/development-plan.md` § 2 (get approval first)                                                        |

---

## Module Boundary Quick Reference

```
src/app/          ← imports everything (Next.js App Router)
src/components/   ← imports lib, hooks, types
src/hooks/        ← imports lib, types
src/lib/          ← imports types only
src/types/        ← no imports
```

Lower layers cannot import higher layers.

---

## Implemented vs target (template)

| Area                         | Template default                    | Adopter milestone                    |
| ---------------------------- | ----------------------------------- | ------------------------------------ |
| `src/app/` scaffold          | Shipped (minimal)                   | **M1** — customize copy/routes       |
| Unit tests                   | `api.test.ts`, `app.config.test.ts` | **M2–M3** — expand coverage          |
| Template CI (`.template-ci`) | `ci:template` on push               | **M4** — delete marker for full gate |
| Full `ci:push` green         | Deferred until M4                   | **M4**                               |
| Sentry / PostHog             | Documented env names                | **M-OBS**                            |
| Brand tokens                 | Schema + examples                   | **M-D1**                             |

Update the **Implemented** column when your fork ships each milestone.
