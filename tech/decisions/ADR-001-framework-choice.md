# ADR-001 — Framework Choice: Next.js 15 with App Router

**ID:** ADR-001 **Title:** Use Next.js 15 App Router as the primary framework
**Date:** [YYYY-MM-DD] **Status:** Accepted

---

## Context

We need to choose a primary web framework for this project. Requirements:

- Server-side rendering (SEO critical)
- TypeScript-first
- Strong ecosystem and hiring pool
- AI tool compatibility (Cursor, v0, Claude Code all need to understand the
  stack)
- Fast developer iteration velocity (vibe coding optimized)
- Vercel deployment target

## Decision

Use **Next.js 15 with App Router** as the primary framework with React 19.

## Alternatives Considered

| Option                      | Summary                                           | Why Not Chosen                                           |
| --------------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| **Next.js 15 + App Router** | RSC, server actions, streaming                    | _Chosen — best SSR + DX + AI tool support_               |
| Remix / React Router v7     | Excellent progressive enhancement, nested routing | Smaller ecosystem, fewer AI training examples            |
| Vite + React SPA            | Fast dev, flexible                                | No SSR, poor SEO for content pages                       |
| Nuxt 4                      | Great Vue ecosystem                               | Team familiarity with React; fewer AI tools tuned to Vue |
| SvelteKit                   | Excellent performance                             | Smaller community; AI code gen less reliable for Svelte  |

## Consequences

### Positive

- Largest React ecosystem — most AI training data → better AI code generation
- Built-in performance primitives (RSC, streaming, image optimization)
- v0 by Vercel explicitly designed for Next.js
- Server Components reduce client-side JS dramatically

### Negative / Trade-offs

- App Router has a learning curve (server vs client component mental model)
- `'use client'` boundary requires deliberate thought

### Implications

- All new pages default to Server Components
- `'use client'` must be justified — tracked in `.cursor/rules/project.mdc`
- Server actions replace traditional API routes for mutations where possible
