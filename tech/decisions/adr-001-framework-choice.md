# ADR-001: Next.js App Router with React and TypeScript

Status: accepted. Date: 2026-03-15; revised 2026-12-11. Decided by: the template
default; a project confirms it or supersedes it in phase 1.

## Context

The template starts web apps, landing pages and full products, built mostly by
coding agents. Public pages need server rendering for search engines; one
language should run on client and server; types must be strict; the framework
must be widely known so that people and agents can work in it without a ramp.
Mobile apps change the runtime through the swap table in `tech/tech-stack.md`.

## Decision

Next.js 15 with the App Router, React 19 and TypeScript 5 in strict mode,
running on Node 22.

## Options considered

| Option                 | For                                                                                     | Against                                                         |
| ---------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Next.js App Router     | server and client in one app; Server Components; static and dynamic pages; metadata API | the server and client split needs care; framework-specific APIs |
| React Router 7 (Remix) | progressive enhancement, nested routes                                                  | smaller ecosystem                                               |
| Vite with a React SPA  | simple and fast in development                                                          | no server rendering, weak for public pages                      |
| SvelteKit or Nuxt      | fast, small bundles                                                                     | a second component model next to React                          |

## Consequences

- Pages and layouts are Server Components by default; `'use client'` goes on the
  smallest component that needs it (`docs/coding-standards.md`).
- Features live in modules that routes compose (`tech/architecture.md`).
- The host must run Next.js on Node 22; hosting is chosen in phase 1
  (`infra/README.md`).
- A new major version of Next.js or React needs a new ADR.
