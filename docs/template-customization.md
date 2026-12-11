# Template Customization Guide

> **Layer C — Adopter guide.** Same steps for every project forked from this
> template. Policy lives in Layer A files (`docs/development-plan.md`,
> `AGENTS.md`, `NAMING_CONVENTIONS.md`) — keep those unless the stack changes
> (ADR + human approval).

**Template status:** **Approved** — governance, agent rules, and design token
_policy_ ship with this template. **Installed** — your app scaffold, tests, full
CI profile, and observability SDKs are _your_ milestones below.

See also: [compliance-checklist.md](compliance-checklist.md) ·
[development-plan.md](development-plan.md)

---

## What works on day one vs what you build

| Area                                                       | Approved (in template)                 | Installed (your milestones)     |
| ---------------------------------------------------------- | -------------------------------------- | ------------------------------- |
| Agent rules, naming, security policy                       | Yes                                    | —                               |
| Design token _policy_ (`design/tokens/tokens.json` schema) | Yes                                    | Brand values at **M-D1**        |
| `product/*`, `vision.md` structure                         | Placeholders                           | Fill at **M-P0**                |
| Next.js app (`src/app/`)                                   | —                                      | **M1**                          |
| Unit / E2E / a11y tests                                    | READMEs only                           | **M2–M3**                       |
| Full `ci:push` parity                                      | Documented                             | **M4** (after scaffold + tests) |
| Sentry / PostHog SDKs                                      | Env var _names_ documented             | **M-OBS**                       |
| SEO (`robots.ts`, sitemap, metadata)                       | Policy in `design/search-discovery.md` | **M-SEO**                       |

---

## M0 — Rename and orient (every fork)

1. Replace `[Project Name]` / `[App Name]` in `CLAUDE.md`, `README.md`,
   `product/*`, `product/vision-and-strategy.md`, and your local env files (see
   `.env.example` for variable names — never commit secrets).
2. Update `ai/context/codebase-map.md` **Implemented** table for your repo.
3. Confirm branch strategy matches [CONTRIBUTING.md](../CONTRIBUTING.md):
   `main` + `staging` (+ optional `development`).
4. If using AI agents: follow [development-plan.md §11](development-plan.md)
   (skills-first, token efficiency).

---

## Parallel tracks and milestones

Complete **M-P0** and **M-D0** before **M1**. Complete **M-OBS** before **M5**
(staging with real users).

| Milestone | Engineering                                     | Design                         | Product                                     | Publish                                            | Observability         |
| --------- | ----------------------------------------------- | ------------------------------ | ------------------------------------------- | -------------------------------------------------- | --------------------- |
| **M-P0**  | —                                               | —                              | PRD, NSM, personas, stories, metrics events | —                                                  | —                     |
| **M-D0**  | —                                               | design-brief + vision          | —                                           | —                                                  | —                     |
| **M-D1**  | —                                               | Brand tokens + contrast check  | —                                           | —                                                  | —                     |
| **M1**    | `src/app/`, `next.config`                       | Wire `globals.css`, a11y shell | —                                           | Page title + H1                                    | —                     |
| **M-D2**  | —                                               | shadcn init (approved dep)     | —                                           | —                                                  | —                     |
| **M-SEO** | —                                               | —                              | —                                           | metadata, robots, sitemap, `llms.txt`              | —                     |
| **M-OBS** | logger, `/api/health`                           | —                              | Wire events from `product/metrics.md`       | —                                                  | Sentry, PostHog       |
| **M2**    | Unit tests, coverage ≥80%                       | —                              | US → test mapping                           | —                                                  | —                     |
| **M3**    | Playwright smoke for P0 flows                   | —                              | —                                           | —                                                  | —                     |
| **M4**    | Remove template-phase marker; auth+DB if needed | Lighthouse in CI               | —                                           | —                                                  | Staging alerts        |
| **M5**    | `ci:pr` → staging                               | UI + copy PR checks            | PR links US / metrics                       | `SEO:` on PR                                       | New events in metrics |
| **M6**    | Production promote                              | —                              | OKR baseline                                | [pre-launch-checklist.md](pre-launch-checklist.md) | Monitoring sign-off   |

### M-P0 (product)

- [ ] [product/prd.md](../product/prd.md) — problem, NSM, P0 scope, out-of-scope
- [ ] [product/personas.md](../product/personas.md) — primary persona
- [ ] [product/user-stories.md](../product/user-stories.md) — ≥1 P0 story with
      error-state AC
- [ ] [product/metrics.md](../product/metrics.md) — North Star + Core Events
      table (names only)
- [ ] [product/roadmap.md](../product/roadmap.md) — NOW items linked to US-IDs
- [ ] [product/glossary.md](../product/glossary.md) — product entity terms

### M-D0–D2 (design)

- [ ] [product/brand.md](../product/brand.md) — voice and references
- [ ] [product/vision-and-strategy.md](../product/vision-and-strategy.md)
- [ ] **M-D1:** Customize `design/tokens/tokens.json`; sync
      `src/styles/globals.css`; `npm run validate-tokens`
- [ ] **M-D2:** `npx shadcn@latest init` — human-approved dependency

### M1 (engineering + design shell)

- [ ] `src/app/layout.tsx` — import `src/styles/globals.css`, `<html lang="…">`,
      skip-to-main link
- [ ] `src/app/page.tsx` — token-based styles only; title + H1 copy defined
- [ ] Harden `src/lib/api.ts` fetch wrapper (`response.ok`) if present
- [ ] Security headers in `next.config` per
      [tech/security.md](../tech/security.md)

### M-SEO (publish)

- [ ] Root `metadata` export; `robots.ts`; `sitemap.ts`
- [ ] JSON-LD stub on home; `public/llms.txt` for technical products
- [ ] See [design/search-discovery.md](../design/search-discovery.md)

### M-OBS (observability)

- [ ] Sentry + PostHog behind env vars — **no outbound telemetry if keys empty**
- [ ] Structured server logging per [tech/security.md](../tech/security.md) §
      Logging
- [ ] `GET /api/health`; verify staging in Sentry / PostHog live view
- [ ] [docs/runbooks/incident-response.md](runbooks/incident-response.md)
- [ ] EU: document consent before enabling analytics
      ([tech/security.md](../tech/security.md))

---

## CI tiers (template phase → full gates)

Adopter-facing names:

| Tier                      | Command                               | When                                   |
| ------------------------- | ------------------------------------- | -------------------------------------- |
| **Template check (fast)** | `npm run ci:commit`                   | Every commit (lint-staged + typecheck) |
| **Template push**         | format check; smoke optional until M3 | Pre-push while scaffold incomplete     |
| **Full check (pre-PR)**   | `npm run ci:push`                     | After **M4** — full local parity       |
| **Pre-PR extended**       | `npm run ci:pr`                       | Before opening PR to `staging`         |

Gitleaks runs in **full** `ci:push` (Tier 2), not on every pre-commit hook.

**Non-negotiable in every tier (including template):** ESLint zero warnings
(`--max-warnings 0` via lint-staged on commit); **never** `--no-verify` on
commit or push. Template phase defers full `ci:push`, not lint discipline.

Optional future scripts (not required in template skeleton): `ci:template`,
`ci:verify-template`, `.template-ci` marker — see
[compliance-checklist.md](compliance-checklist.md) § Deferred.

---

## Coverage vs product KPIs

| Term          | Meaning                                                                 |
| ------------- | ----------------------------------------------------------------------- |
| **Coverage**  | Vitest line/branch/function % — CI gate ≥80% after **M2**               |
| **Core KPIs** | Business metrics in `product/metrics.md` — PostHog etc. after **M-OBS** |

Do not confuse test coverage with signup conversion or revenue.

---

## Traceability (P0 flows)

| User story | Test(s)               | Analytics event            |
| ---------- | --------------------- | -------------------------- |
| US-XXX     | `tests/e2e/….spec.ts` | `event_name` in metrics.md |

---

## MCP security (one page)

- One [connector card](../ai/mcp/connector-card-template.md) per MCP server
- Never allow MCP actions outside the card's allowed list
- Postgres MCP: disable by default until production DB policy is defined
- Sanitize untrusted user content before it enters prompts

---

## Teams using AI agents

Mandatory: [development-plan.md §11](development-plan.md) — load domain skills
before implementing; progressive context loading; search before reading whole
trees. See [AGENTS.md](../AGENTS.md) Skill Routing.

---

## FAQ

**What is template phase?** Policy and docs are ready; app scaffold and full CI
may not be. Use milestones until **Installed** catches **Approved**.

**When do I run full CI?** After **M4** when tests, build, and dependencies
support `npm run ci:push`.

**When do I customize brand tokens?** **M-D1**, before brand-specific UI.

**Can I change Layer A policy?** Only with team agreement and ADR — otherwise
customize Layer B placeholders and build Layer C milestones.

**Can I skip hooks when CI isn't fully green yet?** No. Never `--no-verify` on
commit or push. Fix lint/typecheck failures; defer only the gates listed for
M0–M3 (full `ci:push`), not ESLint zero warnings.
