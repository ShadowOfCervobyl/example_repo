# Tech Stack

**Project:** [Project Name]
**Last Updated:** 2026-03-15

> Every technology in this project is documented here with version, reasoning, and relevant context for AI agents.
> When adding a technology, add it here first. When removing one, update this file.

---

## Core Framework

| Technology | Version | Why |
|-----------|---------|-----|
| **Next.js** | 15.x | App Router, RSC, server actions, built-in performance. Industry standard for React in 2026. |
| **React** | 19.x | Stable concurrent features, actions, native form handling improvements. |
| **TypeScript** | 5.x | Strict mode. Types are required — no `any`. Essential for AI-assisted development accuracy. |

---

## Styling

| Technology | Version | Why |
|-----------|---------|-----|
| **Tailwind CSS** | 4.x | Utility-first, excellent AI tooling support (v0, Cursor). Zero runtime CSS. |
| **CSS Custom Properties** | Native | Design tokens mapped from `design/tokens/tokens.json`. Dark mode switching. |

**Styling rule:** Tailwind utilities for layout/spacing. CSS custom properties for all semantic color and brand values. No hard-coded values anywhere.

---

## Database & ORM

| Technology | Version | Why |
|-----------|---------|-----|
| **PostgreSQL** | 16 | Battle-tested, excellent JSON support, strong ecosystem. |
| **Drizzle ORM** | 0.38+ | Type-safe, lightweight, fast migrations. Excellent TypeScript DX. SQL-like query builder. |
| **Drizzle Kit** | Latest | Migration management, schema visualization. |

---

## Authentication

| Technology | Version | Why |
|-----------|---------|-----|
| **Auth.js (NextAuth v5)** | 5.x | Next.js-native, supports many OAuth providers, session management, server action integration. |

**Supported providers:** Google, GitHub, Email magic link. Add providers in `src/config/app.config.ts`.

---

## State Management

| Technology | Purpose | Why |
|-----------|---------|-----|
| **React built-ins** | Local component state | `useState`, `useReducer`, `useContext`. Prefer over libraries. |
| **Zustand** | Global client state (if needed) | Minimal API, no boilerplate, excellent TypeScript support. |
| **React Query (TanStack)** | Server state & caching | Only if Server Components can't cover the use case. |

**Rule:** Start with React built-ins. Add Zustand only when context prop-drilling becomes painful. Use TanStack Query only for client-side data subscriptions.

---

## Testing

| Technology | Version | Purpose | Why |
|-----------|---------|---------|-----|
| **Vitest** | 3.x | Unit & integration tests | Vite-native, much faster than Jest, compatible API |
| **Testing Library** | 16.x | Component testing | Tests user behavior, not implementation |
| **Playwright** | 1.x | E2E tests | Cross-browser, reliable, excellent tooling |
| **axe-core** | 4.x | Automated accessibility tests | WCAG compliance automation |

---

## AI Tooling (Dev Workflow)

| Tool | Purpose | Config |
|------|---------|--------|
| **Claude Code** | Autonomous coding agent | `CLAUDE.md` |
| **Cursor** | AI-powered IDE | `.cursor/rules/` |
| **Windsurf** | AI multi-file editor | `.windsurfrules` |
| **v0 (Vercel)** | UI scaffold generation | `design/ai-design-workflow.md` |
| **MCP Servers** | Extend agent capabilities | `ai/mcp/mcp-config.json` |

---

## Infrastructure & Deployment

| Technology | Purpose | Why |
|-----------|---------|-----|
| **Vercel** | Hosting & deployment | Next.js-native, Edge Runtime, serverless functions, preview deployments |
| **GitHub Actions** | CI/CD | See `.github/workflows/` |
| **pgBouncer / Neon** | DB connection pooling | Serverless-safe PostgreSQL connections |

---

## Monitoring & Observability

| Technology | Purpose | Why |
|-----------|---------|-----|
| **Sentry** | Error tracking | Industry standard, excellent Next.js integration |
| **PostHog** | Product analytics & session replay | Open source option, privacy-first |
| **Vercel Analytics** | Core Web Vitals monitoring | Native, zero config |

---

## Development Tools

| Tool | Config File | Purpose |
|------|------------|---------|
| **ESLint 9** | `eslint.config.js` | Linting — strict TypeScript + React + accessibility |
| **Prettier 3** | `prettier.config.js` | Code formatting |
| **Husky** | `.husky/` | Git hooks (lint + test before commit) |
| **lint-staged** | `package.json` | Only lint changed files (fast) |

---

## Not Using (and Why)

Documenting what we're not using prevents AI agents from suggesting them.

| Technology | Reason Not Used |
|-----------|----------------|
| Redux | Overkill — Zustand handles our needs with less boilerplate |
| Prisma | Drizzle is faster and has better TS inference for our use case |
| GraphQL | tRPC or REST is sufficient; GraphQL adds complexity without benefit at our scale |
| CSS Modules | Tailwind provides better DX and AI tool support |
| class-variance-authority (CVA) | Token-based CSS custom properties preferred — see `design/tokens/` |
