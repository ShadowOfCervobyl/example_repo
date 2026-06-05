# CLAUDE.md — Project Memory

> Read at session start. Keep concise, current, and actionable. Update when the
> project evolves. **Required before any implementation:**
> `docs/development-plan.md`

**Template status:** **Approved** — governance, agent rules, and design token
_policy_ ship with this template. **Installed** — your app scaffold, tests, full
CI profile, and observability SDKs are _your_ milestones (M0–M6). See
`docs/template-customization.md`.

---

## Project Overview

**Name:** [Project Name] **Type:** [Web App / API / Mobile / Library]
**Status:** [Alpha / Beta / Production] **Stack snapshot:** TypeScript · Next.js
(App Router) · Tailwind CSS · PostgreSQL · Vercel

**One-liner:** [What this product does in one sentence.]

**Doc index:** `docs/README.md` → `docs/development-plan.md` (**required before
any implementation**) → `product/PRD.md` → `tech/architecture.md`

---

## Architecture Map

```
src/
  app/            # Next.js App Router pages and layouts (thin — no logic)
  components/     # UI components (atomic: primitives → composed → organisms)
  lib/            # Pure utilities; no side effects
  hooks/          # Custom React hooks
  styles/         # Global CSS; design token CSS custom properties
  types/          # Shared TypeScript types (no imports from other src layers)
  config/         # Feature flags, app-level constants
tests/
  unit/           # Vitest unit tests (co-located preferred)
  integration/    # API and DB integration tests
  e2e/            # Playwright end-to-end tests
  accessibility/  # axe-core accessibility tests
product/          # PRD, roadmap, personas — for context only
design/           # Design tokens, system, component library
tech/             # Architecture decisions, API spec, security
ai/               # Prompt library, agent workflows, MCP config
docs/             # Process guides and meta documentation
```

---

## Common Commands

```bash
# First-time setup (generates package-lock.json — commit it, then CI switches to 'npm ci')
npm install

npm run dev              # Start dev server (localhost:3000)
npm run build            # Production build
npm run typecheck        # tsc --noEmit (zero errors required)
npm run lint             # ESLint --max-warnings 0 (zero errors and warnings required)
npm run format:check     # Prettier check
npm run test             # Run unit tests (Vitest)
npm run test:coverage    # Unit tests with coverage report
npm run test:integration # Integration tests (API + DB — requires test DB)
npm run test:e2e         # Playwright E2E and regression tests
npm run test:a11y        # Accessibility tests
npm run validate-tokens  # Validate design tokens against DTCG schema
npm run deadcode         # Dead code and unused export check (run after dep/export changes)
npm run ci:commit        # Tier 1: lint-staged + typecheck (Husky pre-commit)
npm run ci:push          # Tier 2: CI parity gate (Husky pre-push) — docs/development-plan.md §9
npm run ci:pr            # Tier 3: ci:push + smoke E2E (manual, same as pre-push)
```

---

## Code Conventions

### Naming

- **Components:** PascalCase (`UserCard.tsx`, `AuthProvider.tsx`)
- **Utilities / hooks files:** kebab-case (`format-date.ts`,
  `use-auth-session.ts`)
- **Hook exports:** `useCamelCase` (`useAuthSession`)
- **Constants:** `SCREAMING_SNAKE_CASE` (`MAX_RETRY_COUNT`)
- **Types/Interfaces:** PascalCase, no `I` prefix (`UserProfile`, not
  `IUserProfile`)
- **Files/paths:** kebab-case for everything except component files

### Architecture Rules

- **No barrel files** — import directly from source files
- **Feature-first** inside `src/components/` — group by domain, not type
- **Server Components by default** — `'use client'` only when browser APIs or
  interactivity require it
- **No `any` types** — use `unknown` and narrow, or define proper types
- **Design tokens only** — no hard-coded color, spacing, or radius in JSX or CSS
- **`@/` path aliases** — no `../../` beyond one level

### Quality gates

- **`npm run lint` must exit 0 with zero warnings** — this is a merge blocker
- **Never `--no-verify`** on commit or push — fix the underlying issue
- **Never `eslint-disable`** without human approval
- **Coverage ≥ 80%** — never lower the threshold

---

## Gotchas

> Read `ai/context/gotchas.md` before modifying existing patterns.

Key gotchas:

- Environment variables: client-side vars must be `NEXT_PUBLIC_*` — never put
  secrets here
- Database: run migrations before testing against local DB
- Design tokens: changes to `design/tokens/tokens.json` require
  `npm run validate-tokens` before committing
- Auth: session checks live in middleware — do not add auth guards in individual
  components
- `'use client'` on a layout makes all children client components — push it to
  the smallest leaf

---

## Deeper Context (load on demand — not all at once)

| Topic                           | File                              |
| ------------------------------- | --------------------------------- |
| Implementation checklist        | `docs/development-plan.md`        |
| Template customization          | `docs/template-customization.md`  |
| Skills-first / token efficiency | `docs/development-plan.md` §11    |
| Full architecture               | `tech/architecture.md`            |
| Tech stack rationale            | `tech/tech-stack.md`              |
| API contracts                   | `tech/api-spec.md`                |
| Security program                | `tech/security.md`                |
| Naming conventions              | `NAMING_CONVENTIONS.md`           |
| Codebase navigation map         | `ai/context/codebase-map.md`      |
| Known footguns                  | `ai/context/gotchas.md`           |
| Design system (all surfaces)    | `design/design-system-central.md` |
| Design tokens                   | `design/tokens/tokens.json`       |
| Component inventory             | `design/component-library.md`     |
| SEO and AEO                     | `design/search-discovery.md`      |
| Product context                 | `product/PRD.md`                  |
| User personas                   | `product/user-personas.md`        |
| Agent rules                     | `AGENTS.md`                       |

---

## Human Approval Required

1. Database schema or migration changes
2. Auth, session, or middleware logic
3. New `npm` dependencies
4. CI/CD workflow changes (`.github/workflows/`)
5. Environment variable names or `.env.example`
6. Public API contract changes (`tech/api-spec.md`)
7. Lowering coverage thresholds or quality gate settings
8. Pricing, billing, or payment-related code

When in doubt, **ask before acting**. Use Plan Mode for multi-file changes.
