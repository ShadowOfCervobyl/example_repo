# Tech Stack

**Project:** [Project Name]

**Template status:** **Approved** — stack _policy_ and dependency rules
documented. **Installed** — pinned versions and SDK wiring are adopter
milestones (M1, M-OBS). See `docs/template-customization.md`.

> Every technology in this project is documented here with version, reasoning,
> and relevant context for AI agents. When adding a technology: get human
> approval, then add it here and to `docs/development-plan.md` in the same PR.
> When removing a technology: update this file and any referencing docs in the
> same PR.

---

## Lean Principle

**Use existing tools deeply before adding new ones.**

Before requesting a new package:

1. Check if the current framework already solves it natively
2. Check if an already-approved dependency handles it
3. Exhaust SQL, server-side logic, and CSS custom properties before adding a JS
   solution
4. Only after all three fail: request approval for a new dependency

The goal is fewer, deeper tools — not more surface area. A codebase with 10
well-understood tools outperforms one with 30 shallowly-used ones.

---

## Core Framework

| Technology     | Version | Why                                                                                     |
| -------------- | ------- | --------------------------------------------------------------------------------------- |
| **Next.js**    | 15.x    | App Router, RSC, server actions, built-in performance. Server-first by default.         |
| **React**      | 19.x    | Stable concurrent features, actions, native form handling.                              |
| **TypeScript** | 5.x     | Strict mode. Types required — no `any`. Essential for AI-assisted development accuracy. |

---

## Styling and Design

| Technology                | Version | Why                                                                                |
| ------------------------- | ------- | ---------------------------------------------------------------------------------- |
| **Tailwind CSS**          | 4.x     | Utility-first, excellent AI tooling support, zero runtime CSS.                     |
| **CSS Custom Properties** | Native  | Design tokens from `design/tokens/tokens.json`. Dark mode switching. All surfaces. |

**Rule:** Tailwind utilities for layout and spacing. CSS custom properties for
all semantic color and brand values. No hard-coded values anywhere.

---

## Component Primitives

| Technology       | Version             | Why                                                                                                                                 |
| ---------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **shadcn/UI**    | Latest              | Accessible, composable primitives (Radix UI + Tailwind). Copy into `src/components/ui/` and own the code — no black-box dependency. |
| **Radix UI**     | Latest (via shadcn) | Headless, accessible primitives — focus trapping, keyboard nav, ARIA out of the box.                                                |
| **Lucide React** | Latest              | Consistent icon system. 16/20/24px only. 1.5px stroke.                                                                              |

**Rule:** Copy shadcn components into `src/components/ui/`. Do not import from a
shadcn dist package. Customise via design tokens — never override styles with
arbitrary values.

---

## Database and ORM

| Technology      | Version       | Why                                                                                       |
| --------------- | ------------- | ----------------------------------------------------------------------------------------- |
| **PostgreSQL**  | 16+           | Battle-tested, excellent JSON support, RLS, strong ecosystem.                             |
| **Drizzle ORM** | Latest stable | Type-safe, lightweight, fast migrations. SQL-like query builder. Excellent TypeScript DX. |
| **Drizzle Kit** | Latest stable | Migration management, schema visualisation.                                               |

---

## Authentication

| Technology                | Version | Why                                                                             |
| ------------------------- | ------- | ------------------------------------------------------------------------------- |
| **Auth.js (NextAuth v5)** | 5.x     | Next.js-native, OAuth providers, session management, server action integration. |

**Supported providers:** Google, GitHub, Email magic link. Add providers in
`src/config/app.config.ts`.

---

## State Management

| Technology          | Use when                                                  | Why                                                    |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| **React built-ins** | Always first                                              | `useState`, `useReducer`, `useContext`. No overhead.   |
| **Zustand**         | Global client state when context prop-drilling is painful | Minimal API, no boilerplate, excellent TypeScript.     |
| **TanStack Query**  | Client-side subscriptions and polling only                | Only when Server Components cannot cover the use case. |

**Rule:** Start with React built-ins. Add Zustand only after context
prop-drilling is demonstrably painful. Add TanStack Query only for real-time
client state. Do not add both.

---

## Testing

| Technology                    | Version | Purpose                                                               |
| ----------------------------- | ------- | --------------------------------------------------------------------- |
| **Vitest**                    | 4.x     | Unit and integration tests. Vite-native, fast. Pin ≥4.1.0 (security). |
| **Testing Library**           | 16.x    | Component tests. Tests user behavior, not implementation.             |
| **Playwright**                | 1.x     | E2E tests. Cross-browser, reliable.                                   |
| **axe-core**                  | 4.x     | Automated accessibility tests. WCAG compliance.                       |
| **MSW (Mock Service Worker)** | 2.x     | API mocking in unit/integration tests.                                |

**Coverage floor:** 80% lines, branches, and functions. Never lower.

---

## Security Tooling

| Tool          | Purpose                                | When                                        |
| ------------- | -------------------------------------- | ------------------------------------------- |
| **Gitleaks**  | Secret scanning                        | Pre-commit hook + CI (every run)            |
| **npm audit** | Known CVE scanning                     | CI (every run); manual before every release |
| **Snyk**      | Deep dependency vulnerability scanning | Recommended for production projects         |
| **Knip**      | Dead code and unused export detection  | Pre-push hook + CI                          |

---

## AI Tooling (Development Workflow)

| Tool             | Purpose                                                    | Config                   |
| ---------------- | ---------------------------------------------------------- | ------------------------ |
| **Claude Code**  | Autonomous coding agent                                    | `CLAUDE.md`              |
| **Cursor**       | AI-powered IDE                                             | `.cursor/rules/`         |
| **Context7 MCP** | Fetch current framework docs (prevents outdated API usage) | `ai/mcp/mcp-config.json` |
| **MCP Servers**  | Extend agent capabilities                                  | `ai/mcp/mcp-config.json` |

**Rule:** Before using any framework API, verify it exists in the current
version. Use Context7 MCP to fetch live docs — do not rely on training data for
version-specific APIs.

---

## Infrastructure and Deployment

| Technology           | Purpose                | Why                                               |
| -------------------- | ---------------------- | ------------------------------------------------- |
| **Vercel**           | Hosting and deployment | Next.js-native, Edge Runtime, preview deployments |
| **GitHub Actions**   | CI/CD                  | See `.github/workflows/`                          |
| **Neon / pgBouncer** | DB connection pooling  | Serverless-safe PostgreSQL connections            |

---

## Monitoring and Observability

| Technology           | Purpose                              | Why                                              |
| -------------------- | ------------------------------------ | ------------------------------------------------ |
| **Sentry**           | Error tracking                       | Industry standard, excellent Next.js integration |
| **PostHog**          | Product analytics and session replay | Open-source option, privacy-first                |
| **Vercel Analytics** | Core Web Vitals monitoring           | Native, zero config                              |

---

## Development Tools

| Tool            | Config               | Purpose                                                                                        |
| --------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| **ESLint 9**    | `eslint.config.js`   | Linting — strict TypeScript + React + accessibility                                            |
| **Prettier 3**  | `prettier.config.js` | Code formatting                                                                                |
| **Husky**       | `.husky/`            | Tier 1 pre-commit: lint-staged + typecheck; Tier 2 pre-push: `ci:push` (CI parity) + smoke E2E |
| **lint-staged** | `package.json`       | Prettier + ESLint on staged files only (fast pre-commit)                                       |
| **Knip**        | `knip.json`          | Dead code / unused export check (`npm run deadcode`)                                           |

---

## Not Using (and Why)

Documenting exclusions prevents AI agents from suggesting rejected tools.

| Technology                     | Reason Not Used                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| Redux                          | Overkill — Zustand handles our needs with less boilerplate. Add ADR if re-evaluating.            |
| Prisma                         | Drizzle is faster with better TS inference for our use case                                      |
| GraphQL                        | REST with server actions is sufficient; GraphQL adds complexity without benefit at current scale |
| CSS Modules                    | Tailwind provides better DX and AI tooling support                                               |
| class-variance-authority (CVA) | Token-based CSS custom properties preferred — see `design/tokens/`                               |
| Lodash                         | Native browser/Node APIs and TypeScript cover our utility needs                                  |
| Axios                          | `fetch` with typed wrappers is sufficient                                                        |

---

## Adding a New Technology

1. Get explicit human approval before installing
2. Document in the PR: problem, alternatives rejected (including from "Not
   Using" table), bundle impact, removal plan
3. Add entry to this file with version, purpose, and reason
4. Update `docs/development-plan.md` § 2 if relevant
5. Verify the package name exists on npmjs.com before installing — AI can
   hallucinate package names
