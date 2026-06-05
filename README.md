# AI-First Project Template

A structured, opinionated starter for software teams building with AI agents.
Every file has a purpose. Every rule is enforced.

**Template status:** **Approved** — governance, agent rules, and design token
_policy_ ship with this template. **Installed** — your app scaffold, tests, full
CI profile, and observability SDKs are _your_ milestones (M0–M6). See
[`docs/template-customization.md`](docs/template-customization.md).

---

## What this is

This template encodes the practices behind disciplined AI-assisted development —
the patterns that keep AI-generated output production-quality rather than
prototype-quality. It is opinionated by design: concrete rules, automated
enforcement, and clear ownership over every architectural decision.

Use it to start a new project, or extract the parts that solve specific pain
points in an existing one.

---

## Who it is for

Teams and developers who:

- Use AI coding agents (Claude Code, Cursor, or similar) as part of their
  workflow
- Want automated quality gates, not just guidelines in a wiki
- Need a structure that scales from prototype to production without a rewrite
- Care about security, accessibility, and long-term maintainability alongside
  shipping speed

---

## What is included

- **Master Development Plan** — a binding contract that governs every
  implementation, human or AI
- **Centralized design system** — design tokens, shadcn/UI primitives, and copy
  standards for all surfaces (web, admin, marketing, email, mobile)
- **Security program** — OWASP Top 10, CWE taxonomy, Gitleaks in `ci:push` and
  CI, RLS testing protocol
- **Quality gates** — 80% coverage floor, zero-warning lint, pre-commit and
  pre-push Husky hooks
- **CI pipeline** — secrets scan, dependency audit, quality, sharded unit tests,
  coverage gate, build, sharded E2E, accessibility
- **Docs quality gate** — CI checks that source changes include corresponding
  documentation updates
- **SEO and AEO** — structured data, Core Web Vitals targets, AI engine
  discoverability
- **AI context layer** — agent memory, codebase map, known footguns, prompt
  library, skill routing
- **Documentation system** — one canonical owner per topic, no duplication
  enforced

---

## Quick start

```bash
# Clone and install
git clone <your-repo-url> my-project
cd my-project
npm install

# Copy environment variables (after M1 — see .env.example)
cp .env.example .env.local

# Fresh fork: fast gate until M4 (full ci:push)
npm run ci:commit

# After M4 — full local parity before PR
npm run ci:push

# Start development (after M1 scaffold)
npm run dev
```

See [`docs/template-customization.md`](docs/template-customization.md) for
milestone checklists.

---

## Core concepts

### The master development plan

`docs/development-plan.md` is the binding implementation contract for every
change. It covers planning protocols, governance, security requirements, quality
gates, testing requirements, and the definition of done. Read it before writing
any code.

### Design tokens

All visual values — color, spacing, radius, shadow, typography, motion —
originate in `design/tokens/tokens.json` and flow to every surface. No
hard-coded values anywhere. Dark mode and all surfaces are covered from the same
source.

### Quality gates

Canonical CI tiers and the local vs remote parity matrix live in
[`docs/development-plan.md`](docs/development-plan.md) §9.

| Phase                             | Local command               | When                                 |
| --------------------------------- | --------------------------- | ------------------------------------ |
| Template (`.template-ci` present) | `npm run ci:template`       | Pre-push until **M4**                |
| Every commit                      | `npm run ci:commit`         | Husky pre-commit                     |
| Full gate                         | `npm run ci:push` / `ci:pr` | After **M4** (delete `.template-ci`) |

Coverage floor: 80% across all metrics. Never lower.

**Non-negotiable (every phase, including template):**

- `npm run lint` — **zero errors and zero warnings** (`--max-warnings 0`)
- **Never** `git commit --no-verify` or `git push --no-verify` — fix the hook

### Working with AI agents

Each AI tool picks up project context automatically:

| Tool        | Config           |
| ----------- | ---------------- |
| Claude Code | `CLAUDE.md`      |
| Cursor      | `.cursor/rules/` |

Load `CLAUDE.md` and `docs/development-plan.md` at the start of every AI
session.

---

## Repository structure

```
.
├── CLAUDE.md                        # AI session memory — load first
├── AGENTS.md                        # Agent rules, hard limits, skill routing
├── CONTRIBUTING.md                  # Contribution workflow
├── docs/
│   ├── development-plan.md          # Master development plan — required reading
│   ├── template-customization.md    # Adopter guide — M0–M6 milestones
│   ├── compliance-checklist.md      # Maintainer/adopter doc audits
│   ├── vibe-coding-guide.md         # AI-assisted development methodology
│   ├── pre-launch-checklist.md      # Pre-release verification checklist
│   └── README.md                    # Documentation index and canonical owners table
├── design/
│   ├── design-system-central.md     # Centralized design system (all surfaces)
│   ├── search-discovery.md          # SEO and AEO reference
│   └── tokens/tokens.json           # Design tokens — single source of truth
├── src/
│   ├── app/                         # Next.js App Router pages (thin — no logic)
│   ├── components/                  # UI components (atomic design + shadcn/UI)
│   ├── lib/                         # Pure utilities and server actions
│   ├── hooks/                       # Custom React hooks
│   ├── styles/                      # Global CSS and token CSS custom properties
│   ├── types/                       # Shared TypeScript types
│   └── config/                      # Feature flags and app constants
├── tech/
│   ├── architecture.md              # System design and module boundaries
│   ├── security.md                  # Security program (OWASP, CWE, RLS, SAST)
│   ├── tech-stack.md                # Every dependency documented and justified
│   └── decisions/                   # Architecture Decision Records (ADRs)
├── ai/
│   ├── context/                     # Agent memory: codebase map, gotchas, conventions
│   ├── agents/                      # Agent workflow definitions
│   ├── prompts/                     # Reusable prompt templates
│   └── mcp/                         # Model Context Protocol connector cards
├── tests/
│   ├── unit/                        # Vitest unit tests (co-locate with source preferred)
│   ├── integration/                 # API and DB integration tests
│   ├── e2e/                         # Playwright E2E and regression tests
│   └── accessibility/               # axe-core accessibility tests
├── product/                         # PRD, roadmap, personas, user stories
├── infra/                           # Environment and infrastructure docs
└── .github/
    ├── workflows/                   # CI/CD pipelines
    └── PULL_REQUEST_TEMPLATE.md     # PR checklist
```

---

## Documentation

All documentation follows a single canonical owner rule: each topic is owned by
exactly one file. Others link to it rather than repeating its content. The full
index and owner table are in `docs/README.md`.

Start here before any implementation:

1. `docs/development-plan.md` — implementation rules and definition of done
2. `CLAUDE.md` — project stack, commands, and AI session memory
3. `ai/context/codebase-map.md` — directory navigation map
4. `ai/context/gotchas.md` — known footguns

---

## Contributing

See `CONTRIBUTING.md` for the contribution workflow. See
`docs/development-plan.md` for the full implementation standard.

---

## License

MIT
