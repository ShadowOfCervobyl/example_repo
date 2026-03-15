# CLAUDE.md — Project Memory

> This file is automatically read by Claude Code, Cursor, and Windsurf at the start of each session.
> Keep it concise, current, and actionable. Update it when the project evolves.
> For deeper context, see the pointers in the **Deeper Context** section.

---

## Project Overview

**Name:** [Project Name]
**Type:** [Web App / API / Mobile / Library]
**Status:** [Alpha / Beta / Production]
**Stack snapshot:** TypeScript · Next.js 15 (App Router) · Tailwind CSS · Drizzle ORM · PostgreSQL · Vercel

**One-liner:** [What this product does in one sentence.]

---

## Architecture Map

```
src/
  app/             # Next.js App Router pages & layouts
  components/      # UI components (atomic: atoms → molecules → organisms)
  lib/             # Pure utilities, no side effects
  hooks/           # Custom React hooks
  styles/          # Global CSS, design token CSS custom properties
  types/           # Shared TypeScript types & interfaces
  config/          # Feature flags, app-level constants
tests/
  unit/            # Vitest unit tests (co-located *.test.ts preferred)
  integration/     # API & DB integration tests
  e2e/             # Playwright end-to-end tests
  accessibility/   # axe-core accessibility tests
product/           # PRD, roadmap, personas — for context only
design/            # Design tokens, system, Figma guide
tech/              # Architecture decisions, API spec, security
ai/                # Prompt library, agent workflows, MCP config
```

---

## Common Commands

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run test         # Run all unit tests (Vitest)
npm run test:e2e     # Run Playwright e2e tests
npm run lint         # ESLint
npm run format       # Prettier format
npm run typecheck    # tsc --noEmit
npm run validate-tokens  # Validate design tokens against DTCG schema
```

---

## Code Conventions

### Naming
- **Components:** PascalCase (`UserCard.tsx`, `AuthProvider.tsx`)
- **Utilities:** camelCase (`formatDate.ts`, `parseQueryString.ts`)
- **Hooks:** `use` prefix + camelCase (`useAuthSession.ts`)
- **CSS classes:** BEM-inspired or Tailwind utilities — no arbitrary values unless token-mapped
- **Constants:** SCREAMING_SNAKE_CASE (`MAX_RETRY_COUNT`)
- **Types/Interfaces:** PascalCase, no `I` prefix (`UserProfile`, not `IUserProfile`)
- **Files:** kebab-case for pages/routes, PascalCase for component files

### Architecture Rules
- **No barrel files** (`index.ts` re-exports everywhere) — import directly
- **Feature-first organization** inside `src/components/` — group by feature not type at scale
- **Server Components by default** in Next.js — add `'use client'` only when needed
- **No `any` types** — use `unknown` and narrow, or define proper types
- **Design tokens only** — no hard-coded color/spacing values in JSX or CSS

### Philosophy
- Small, focused functions with single responsibility
- Co-locate tests with source files when writing unit tests
- All new features need at least one unit test and one accessibility test

---

## Gotchas & Warnings

> ⚠️ **Always read `ai/context/gotchas.md`** before making changes — it documents known footguns.

Key gotchas:
- Environment variables: client-side vars must be prefixed `NEXT_PUBLIC_` — see `.env.example`
- Database: run migrations with `npm run db:migrate` before testing against local DB
- Design tokens: changes to `design/tokens/tokens.json` must be run through `scripts/validate-tokens.js` before committing
- Auth: session checks live in middleware — don't add auth guards in individual components

---

## Deeper Context (Progressive Disclosure)

Claude will read these on demand — don't load all at once:

- **Full architecture:** `tech/architecture.md`
- **Tech stack rationale:** `tech/tech-stack.md`
- **API contracts:** `tech/api-spec.md`
- **Security rules:** `tech/security.md`
- **All naming conventions:** `ai/context/conventions.md`
- **Codebase map (compact):** `ai/context/codebase-map.md`
- **Known anti-patterns:** `ai/context/gotchas.md`
- **Design system:** `design/design-system.md`
- **Design tokens:** `design/tokens/tokens.json`
- **Component inventory:** `design/component-library.md`
- **Product context:** `product/PRD.md`
- **User personas:** `product/user-personas.md`

---

## What AI Should NOT Do Without Human Approval

1. Change database schema or migrations
2. Modify authentication / session logic
3. Change environment variable names
4. Delete or rename existing public API endpoints
5. Introduce new third-party dependencies
6. Modify `.github/workflows/` CI pipelines
7. Change pricing, billing, or payment-related code

When in doubt, **ask before acting**. Use Plan Mode for complex multi-file changes.
