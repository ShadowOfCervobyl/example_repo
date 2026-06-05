# Development Plan — Master

**Mandatory for every implementation** — human or AI. Read before writing any
code.

- Product scope: `product/PRD.md`
- Security binding: `tech/security.md` — read before auth, data, API, env, or CI
  changes
- Doc index: `docs/README.md`
- **Template adopters:** `docs/template-customization.md` (milestones M0–M6)

---

## 0. Planning before prompting

This is the highest-leverage step. Experienced developers who plan before
generating code consistently outperform those who prompt immediately.

### Data structure first

Define schema, storage, and entity relationships **before** any UI or logic.
Architecture is near-impossible to restructure after a polished UI is built.

1. Model entities and relationships in `tech/data-model.md`
2. Define TypeScript types in `src/types/`
3. Present types for human approval before writing any implementation
4. Only after approval: write components, actions, queries

### Wireframe before prompting

Sketch the layout before generating UI. A concrete wireframe (Excalidraw, Figma,
pen sketch) prevents the AI from defaulting to generic SaaS patterns. Tell the
agent: "follow this layout exactly."

Export the sketch and attach it to your feature prompt or reference it in
`ai/prompts/`.

### Proposal format (every non-trivial feature)

Before implementation, create or reference three artifacts:

| Artifact      | Contains                                                    |
| ------------- | ----------------------------------------------------------- |
| `proposal.md` | What it is, why, scope, non-scope                           |
| `design.md`   | Wireframe reference, token plan, component plan, copy notes |
| `tasks.md`    | Step-by-step breakdown — one task = one focused prompt      |

Store these in `docs/00-context/` or `product/decisions/` for the relevant
story. Link from the PR.

### Interface-first rule

**Never write implementation before the interface is approved.**

1. Define all TypeScript types, props, and function signatures in isolation
2. Present the interface to the human for review
3. Only after explicit approval: write the implementation

This prevents wasted compute on wrong abstractions and ensures shared
understanding.

### Plan Mode

For multi-file tasks: use Plan Mode (Shift+Tab in Cursor, `--plan` in Claude
Code). The agent researches the codebase, asks clarifying questions, and
presents a plan for approval before writing a single line.

**Never start with "build the whole thing."** Break work into screens → features
→ logic.

---

## 1. Governance

### Branch strategy

Repositories always maintain at least two long-lived branches:

| Branch        | Status       | Purpose                                                           |
| ------------- | ------------ | ----------------------------------------------------------------- |
| `main`        | **Required** | Production — merged from `staging` only                           |
| `staging`     | **Required** | Integration — PR target before production                         |
| `development` | Optional     | Daily feature work if the team warrants a third long-lived branch |

Never push directly to `main`. Never bypass this with `--no-verify`.

### Doc-after-code

Update specification docs **only after** behavior is implemented and tests pass
in the **same PR**. Do not mark features done before merge. Do not create
parallel implementation logs.

**A feature is DONE only when:**

- Code is shipped and merged
- All tests pass (unit + integration + E2E as applicable)
- CI is green
- Coverage threshold is maintained (≥ 80%)

Documenting something as "done" before these criteria are met is a false signal
that ships tech debt.

### Human approval required

- Database schema or migration changes
- Auth, session, or middleware logic
- New `npm` dependencies (see §2)
- CI/CD workflow changes
- Environment variable names or `.env.example`
- Public API contract changes in `tech/api-spec.md`
- **Business logic, pricing, calculations, or access-control rules** — never
  change these without explicit owner approval; silent logic changes cause
  silent failures
- Any file or block marked `<!-- HUMAN-OWNED -->`

When in doubt: ask before acting. Use Plan Mode for complex multi-file changes.

### Zero-day and critical vulnerability rule

If a security vulnerability, critical bug, or zero-day risk is discovered
**anywhere in the codebase** — even outside the current task scope — stop and
report it immediately. Do not continue the current task until the vulnerability
is documented and a fix plan is agreed with the owner. Security > velocity,
always.

### Git and CI discipline

**Forbidden — no exceptions:**

- `git commit --no-verify`
- `git push --no-verify`
- `eslint-disable` comments without human approval
- Lowering or bypassing coverage thresholds
- Skipping CI jobs

**Git checkpoint before multi-file changes:**

```bash
git add -A && git commit -m "checkpoint: before [task-name]"
```

This is mandatory before any agent run that touches more than 3 files. If an
agent run breaks something, this checkpoint makes it trivial to roll back.

**Lint:** `npm run lint` must exit 0 with **zero errors and zero warnings**
(`--max-warnings 0`). Warnings are merge blockers.

**Always run `npm run ci:push` locally before pushing.** See §9 for CI tiers.

---

## 2. Lean dependencies

**Default: zero new packages.** Exhaust the existing tech stack's features,
built-in platform APIs, and framework capabilities before reaching for any
library.

### Use the existing stack depth first

Before requesting a new package:

1. Check if the existing framework already solves the problem natively
2. Check if an approved dependency already handles it (see `tech/tech-stack.md`)
3. Exhaust SQL, server-side logic, and CSS custom properties before adding a JS
   solution
4. Only if none of the above works: request a new dependency

### Before `npm install`

1. Stop. Get **explicit human approval**.
2. **Verify the package exists**: run `npm list <pkg>` or search npmjs.com. AI
   can hallucinate package names — installing a hallucinated package is a
   supply-chain risk (slopsquatting).
3. Document in the PR: problem, alternatives rejected, bundle impact, removal
   plan.
4. Add to `tech/tech-stack.md` in the **same PR** with version pin and one-line
   reason.

### Forbidden without ADR

Second ORM or auth stack, global state library when React context suffices,
utility library when native APIs work, duplicate UI kits, GraphQL server without
clear need.

### Dependency hygiene (ongoing)

- `npm audit` in CI — high or critical CVEs fail the build
- No deprecated packages — check `npm outdated` before each release
- Lock file (`package-lock.json`) committed to Git
- All installed packages must be actively used — run `npm run deadcode` when
  deps or exports change
- Review every AI-suggested dependency before installing — AI can hallucinate
  package names

---

## 3. Architecture principles

**Reference:** `tech/architecture.md` — read before any cross-cutting change.

### Lean layers

```
src/app/          → routes and pages only (thin)
src/components/   → UI; no business logic; no service role
src/lib/          → pure utilities; no side effects
src/hooks/        → state and data logic
src/types/        → shared TypeScript types (no imports)
src/config/       → app constants, feature flags
```

No extra layers (`services/`, `repositories/`) without an ADR.

### Long-term principles

- **Scalable** — design for 10× data, users, and features from the first line
- **Maintainable** — max 300 lines per file, max 50 lines per function
- **Observable** — every critical flow has error tracking and performance
  metrics
- **No barrel files** — direct imports; no `index.ts` re-exports
- **Server first** — RSC / SSR by default; `'use client'` only when browser APIs
  or interactivity require it
- **No circular dependencies** — lower layers cannot import higher layers
- **Extend before creating** — search for an existing utility or component
  before writing a new one

### Cascading change awareness

Before any change, consider: **what else could this break?** AI agents miss
cascading effects across modules. For changes that touch shared types, API
contracts, auth logic, or design tokens — explicitly search for all consumers
before modifying.

---

## 4. Centralized design system

**Reference:** `design/design-system-central.md` — read before any UI change.

### Single source of truth

All visual values — color, spacing, radius, shadow, typography, motion timing —
originate in `design/tokens/tokens.json`. No hard-coded values anywhere.

### Scope

The design system governs **all surfaces**: web app, admin, marketing,
transactional email, mobile, and any future channel. Do not create
surface-specific design values outside the token system.

### shadcn/UI as the component primitive foundation

Primitives are built on shadcn/UI (Radix UI + Tailwind). Copy components into
`src/components/ui/` and customise via design tokens — never modify shadcn
source files in-place. This keeps primitives accessible and keyboard-friendly by
default.

### Token workflow

```bash
npm run validate-tokens   # validate against DTCG schema before committing
```

Changes to `design/tokens/tokens.json` must be committed in the same PR as code
that uses them.

### Design non-negotiables

- Design tokens only — no `#hex`, `rgb()`, or hard-coded pixel values
- WCAG 2.2 AA minimum; AAA where feasible
- Dark mode required — semantic tokens, never primitive colors
- `prefers-reduced-motion` respected on every animation
- **Wireframe first, code second** — never generate UI without a layout
  reference

---

## 5. Copy and content standards

**Reference:** `design/design-system-central.md` § Copy guidelines.

### Applies when

New or changed strings appear in web UI, admin, marketing, transactional email,
notifications, or any customer-facing surface.

### Rules

- Use the voice and tone defined in the design system
- Define micro-copy (CTAs, empty states, errors, confirmations) before
  implementing UI
- Error messages must not expose internal state — map to user-friendly messages
- Every error message must say: what happened + what to do next
- AI-generated copy is a draft only — review against voice and brand before
  shipping

---

## 6. Security

**Reference:** `tech/security.md` — binding. Read before auth, API, data, env,
or CI changes.

### Non-negotiable

- Secrets in `.env.local` only — never in code, never in Git
- All user input validated server-side with Zod
- Parameterized queries only — no string interpolation in SQL
- Rate limiting on all user-facing API endpoints
- Auth in middleware — not in components
- Error responses must not leak internal state
- Gitleaks secret scan on every push (local `ci:push` + remote CI)

### Security system prompt

Use the security system prompt from `tech/security.md` § Security posture for
every AI session touching auth, API, or data. Research shows this framing
reduces AI-generated vulnerability rates by 47–56%.

---

## 7. SEO and AEO

**Reference:** `design/search-discovery.md` — read before any publish-facing
change.

### Non-negotiable

- Unique `<title>` and `<meta name="description">` on every public page
- Structured data (JSON-LD) on all indexable content pages
- Open Graph and Twitter Card meta on all public pages
- Core Web Vitals targets met before shipping (LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤
  200ms)
- AEO: FAQ schema, entity definitions, direct-answer formatting

---

## 8. Folder structure and naming

**Authority:** `NAMING_CONVENTIONS.md` → `tech/architecture.md` § Module
boundaries.

| Adding            | Location                                          |
| ----------------- | ------------------------------------------------- |
| Page or route     | `src/app/[route]/page.tsx`                        |
| UI component      | `src/components/[feature]/PascalCase.tsx`         |
| shadcn primitive  | `src/components/ui/ComponentName.tsx`             |
| Utility           | `src/lib/[module].ts`                             |
| Hook              | `src/hooks/use-kebab-case.ts`                     |
| Server action     | `src/lib/actions/[feature]-actions.ts`            |
| Schema validation | `src/lib/validation/[feature]-schema.ts`          |
| Shared types      | `src/types/[domain].types.ts`                     |
| Unit test         | co-located `[File].test.ts` or `[File].test.tsx`  |
| Integration test  | `tests/integration/[feature].integration.test.ts` |
| E2E test          | `tests/e2e/[flow].spec.ts`                        |
| A11y test         | `tests/accessibility/[scope].a11y.test.ts`        |

**Merge blockers:** kebab-case for all paths and non-component files; `@/` path
aliases; no barrel `index.ts`; PascalCase for component files and exports.

---

## 9. Quality gates and CI tiers

Local CI mirrors GitHub Actions (`.github/workflows/ci.yml`) in two Husky tiers.
**`npm run ci:push` has parity with remote CI** for every job except full E2E
(smoke only locally), docs-gate, and Lighthouse.

### Non-negotiable gates (all phases — including template)

These rules apply from the first commit on any fork. **No exceptions.**

| Gate               | Requirement                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **ESLint**         | `npm run lint` exits **0** with **zero errors and zero warnings** (`eslint . --max-warnings 0`). Warnings are merge blockers, not advisory. |
| **lint-staged**    | Pre-commit runs ESLint with `--max-warnings 0` on every staged `*.{ts,tsx,js,jsx}` file.                                                    |
| **Hook bypass**    | **Never** `git commit --no-verify` or `git push --no-verify`. Fix the root cause.                                                           |
| **eslint-disable** | **Never** without explicit human approval — fix the code instead.                                                                           |

Template phase (before M4) may defer full `ci:push`; it **does not** defer lint
discipline or the no-verify ban. See `docs/template-customization.md`.

### Tier 1 — Commit hook (every commit, ~5–15s)

Husky `.husky/pre-commit` runs:

```bash
npm run ci:commit   # lint-staged (Prettier + ESLint on staged files) + typecheck
```

Staged-file lint keeps commits fast; project-wide typecheck catches cross-file
type errors. Everything else runs at push time.

### Tier 2 — Push hook (every push, ~2–5min)

Husky `.husky/pre-push` branches on template phase:

```bash
# While .template-ci exists (M0–M3):
npm run ci:template

# After M4 (delete .template-ci):
npm run ci:push
npm run test:e2e:smoke:optional  # @smoke E2E when tests/e2e/*.spec.ts exist
```

### Tier 3 — Pre-PR (manual, before opening PR)

Same as the push hook — use when you want to verify without pushing:

```bash
npm run ci:pr   # ci:push + test:e2e:smoke:optional
```

### Template phase (fresh fork — before M4)

Bare template forks may not pass full `ci:push` until scaffold, tests, and
dependencies exist. Use milestone gates in `docs/template-customization.md`
instead of lowering thresholds.

| Phase                              | Local expectation                               | Remote CI                                                         |
| ---------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------- |
| **M0–M3** (`.template-ci` present) | `ci:commit` on commit; `ci:template` on push    | Security, Quality, Build, Template verify; full-gate jobs skipped |
| **M4+** (delete `.template-ci`)    | Full `ci:push` / `ci:pr` before PR to `staging` | Full workflow matrix                                              |

Gitleaks is **not** part of the pre-commit hook — it runs in Tier 2 (`ci:push`)
at M4+. Remote CI runs Gitleaks in template phase too (remote is stricter than
local `ci:template`).

`ci:template` runs: `ci:commit`, `format:check`, `validate-tokens`, and
`ci:verify-template` (doc consistency greps). See `scripts/verify-template.mjs`.

### Local vs remote CI parity matrix

| GitHub Actions job (display name)               | Local command                                          | Tier                                |
| ----------------------------------------------- | ------------------------------------------------------ | ----------------------------------- |
| `2 · Security — Secret Scan (Gitleaks)`         | `npm run gitleaks`                                     | `ci:push` (M4+)                     |
| `2 · Security — Dependency Audit`               | `npm audit --audit-level=high`                         | `ci:push`                           |
| `3 · Quality — Lint, Typecheck & Design Tokens` | `format:check`, `lint`, `typecheck`, `validate-tokens` | `ci:push` / `ci:template`           |
| `4 · Template — Repo Verification`              | `npm run ci:verify-template`                           | `ci:template`                       |
| `4 · Tests — Unit Tests` + Coverage Gate        | `npm run test:coverage` (≥80% all metrics)             | `ci:push`                           |
| `4 · Tests — Integration`                       | `npm run test:integration`                             | `ci:push`                           |
| `4 · Hygiene — Dead Code Check`                 | `npm run deadcode`                                     | `ci:push`                           |
| `4 · Tests — Accessibility`                     | `npm run test:a11y`                                    | `ci:push`                           |
| `5 · Build — Production Build`                  | `npm run build`                                        | `ci:push` / `ci:template`           |
| `6 · E2E — Playwright` (smoke locally)          | `npm run test:e2e:smoke:optional` (`@smoke` only)      | pre-push / `ci:pr`                  |
| `3 · Quality — Docs Gate (PR only)`             | —                                                      | **remote PR only**                  |
| `6 · Performance — Lighthouse Budget`           | —                                                      | **remote PR only**                  |
| Full E2E suite (all Playwright tests)           | —                                                      | **remote PR to staging/main only**  |
| `7 · Summary — Pipeline Complete`               | —                                                      | **remote only** (branch protection) |

**Branch protection:** require `7 · Summary — Pipeline Complete` on
`staging`/`main`. Skipped jobs (template phase) do not block when configured
correctly in GitHub. `[skip-docs-gate]` in the PR title bypasses the docs gate —
maintainer approval only.

`npm run gitleaks` requires the Gitleaks CLI locally; without it the script
skips with a warning (CI always runs Gitleaks).

Never lower the coverage threshold. If coverage drops, add tests.

---

## 10. Testing requirements

**Reference:** `tests/README.md`.

### Coverage floor

Minimum **80%** line, branch, and function coverage. CI fails below this.
Threshold is a floor — aim higher.

### Test tiers — shipped with every feature

| Tier        | Location               | Required when                                   |
| ----------- | ---------------------- | ----------------------------------------------- |
| Unit        | co-located `*.test.ts` | All functions with logic > 2 lines              |
| Integration | `tests/integration/`   | All API routes, server actions, DB interactions |
| E2E         | `tests/e2e/*.spec.ts`  | All critical user flows                         |
| A11y        | `tests/accessibility/` | All new or changed UI components                |

Every story ships with tests covering acceptance criteria. No exceptions.

### TDD

Red → green → refactor for `src/lib/` and server actions. Write the failing test
first.

---

## 11. Skill routing and token efficiency (agents) — mandatory

**Reference:** `AGENTS.md` § Skill Routing and § Token efficiency.

### Skills-first (required)

Before implementing, searching the codebase, or answering architecture
questions:

1. Check whether a domain skill applies (`$HOME/.agents/skills/<name>/SKILL.md`
   or Cursor skill plugins).
2. If a skill matches — even ~1% chance — **load and follow it** before writing
   code or running broad file reads.
3. Run `npx skills update -g -y` if skills are more than 7 days old.

### Token efficiency (LLM context — not design tokens)

Preserve context window for reasoning, not redundant file content:

| Do                                                    | Don't                                     |
| ----------------------------------------------------- | ----------------------------------------- |
| Load `CLAUDE.md` + this plan + one area doc           | Paste entire directories into chat        |
| `grep` / targeted `read` for symbols and paths        | Read every file "to understand the repo"  |
| Progressive context per `AGENTS.md` § Context Loading | Duplicate policy prose in prompts         |
| Link to canonical docs                                | Copy §9 CI matrix into every agent prompt |

**Design tokens** (`design/tokens/tokens.json`, `--token-*` CSS variables) are a
separate topic — see `design/tokens/README.md`.

Disambiguation: **token efficiency** = LLM context discipline; **design tokens**
= visual values from `tokens.json`.

---

## 12. Continual learning (agents)

**Reference:** `ai/context/continual-learning.md`.

### Session start

1. Load `CLAUDE.md` + `ai/context/codebase-map.md` + this plan
2. Load the relevant section-specific doc (see `AGENTS.md` § Context Loading)
3. Check `ai/context/gotchas.md` before touching complex areas

### Session end

- If directory structure changed: update `ai/context/codebase-map.md`
- If a new footgun was discovered: add to `ai/context/gotchas.md`
- If a new pattern was established: update `tech/architecture.md`
- Never update docs for unshipped behavior

### Context management

| Signal                               | Action                   |
| ------------------------------------ | ------------------------ |
| Switching to a different task        | Start a new session      |
| Agent repeating mistakes or confused | Start a new session      |
| One logical unit is complete         | Start a new session      |
| Iterating on the same feature        | Continue current session |
| Debugging something just built       | Continue current session |

Context rot is real — long sessions accumulate noise and cause agents to break
unrelated things. Start fresh sessions often.

---

## 13. Documentation deduplication

**Policy:** one canonical owner per topic. Link, never copy.

| Topic                        | Canonical file                       |
| ---------------------------- | ------------------------------------ |
| This execution ritual        | `docs/development-plan.md`           |
| Architecture                 | `tech/architecture.md`               |
| Naming                       | `NAMING_CONVENTIONS.md`              |
| Tech stack and deps          | `tech/tech-stack.md`                 |
| Security program             | `tech/security.md`                   |
| API contracts                | `tech/api-spec.md`                   |
| CI/CD                        | `.github/workflows/`                 |
| Design system (all surfaces) | `design/design-system-central.md`    |
| Design tokens                | `design/tokens/tokens.json`          |
| SEO and AEO                  | `design/search-discovery.md`         |
| Testing practices            | `tests/README.md`                    |
| Agent rules                  | `AGENTS.md`                          |
| Agent session memory         | `CLAUDE.md`                          |
| Known footguns               | `ai/context/gotchas.md`              |
| Codebase navigation          | `ai/context/codebase-map.md`         |
| Pre-launch checklist         | `docs/pre-launch-checklist.md`       |
| Template customization       | `docs/template-customization.md`     |
| Docs compliance (maintainer) | `docs/compliance-checklist.md`       |
| Agent/process glossary       | `docs/glossary.md`                   |
| Product entity glossary      | `product/glossary.md`                |
| Incident response (stub)     | `docs/runbooks/incident-response.md` |

---

## 14. Per-implementation checklist

| Step | Action                                                                               |
| ---- | ------------------------------------------------------------------------------------ |
| 0    | Load this plan + `CLAUDE.md` + `ai/context/codebase-map.md` + story                  |
| 0a   | **Skills-first** — load domain skill if applicable (`§11`); progressive context only |
| 1    | Confirm acceptance criteria; ask if ambiguous                                        |
| 2    | **Data structure first** — define types for human approval before implementation     |
| 3    | Git checkpoint: `git add -A && git commit -m "checkpoint: before [task]"`            |
| 4    | Architecture change checklist if DB / auth / API (`tech/architecture.md`)            |
| 5    | Security checklist for any sensitive surface (`tech/security.md`)                    |
| 6    | **Dependency gate** — no new packages without approval; verify package exists first  |
| 7    | Plan file paths per `NAMING_CONVENTIONS.md` and §8                                   |
| 8    | Write failing tests (red)                                                            |
| 9    | Implement minimal code (green)                                                       |
| 10   | `typecheck`; `lint` (0 errors, 0 warnings); full test suite; coverage ≥ 80%          |
| 11   | Hygiene: no dead code, no debug statements, no committed artifacts                   |
| 12   | Docs gate: update canonical files for shipped behavior; never duplicate              |
| 13   | If publish-facing: SEO/AEO checklist (`design/search-discovery.md`)                  |
| 14   | If UI change: token check; accessibility check; copy review                          |
| 15   | Run `npm run ci:push` locally — must pass before PR                                  |

---

## 15. Definition of done

**A feature is done only when all of the following are true. There are no
exceptions.**

- [ ] Code is shipped and merged to the target branch
- [ ] Acceptance criteria covered by tests (unit + integration + E2E as
      applicable)
- [ ] `npm run typecheck` — zero errors
- [ ] `npm run lint` — zero errors, zero warnings
- [ ] Coverage ≥ 80% (not lower than before this change)
- [ ] `npm run ci:push` passes locally
- [ ] No unapproved dependencies
- [ ] No committed build artifacts or debug code
- [ ] Canonical docs updated for any shipped contract
- [ ] PR template complete with CI checklist
- [ ] Human sign-off for business logic or governance changes
- [ ] Security checklist satisfied for sensitive changes
- [ ] SEO/AEO checklist satisfied for publish-facing changes
- [ ] Gitleaks scan passes

---

## Related

- [AGENTS.md](../AGENTS.md) — agent rules and hard limits
- [CLAUDE.md](../CLAUDE.md) — session memory
- [CONTRIBUTING.md](../CONTRIBUTING.md) — contributor workflow
- [NAMING_CONVENTIONS.md](../NAMING_CONVENTIONS.md) — naming rules
- [tech/architecture.md](../tech/architecture.md) — system design
- [tech/security.md](../tech/security.md) — security program
- [design/design-system-central.md](../design/design-system-central.md) — design
  system
- [design/search-discovery.md](../design/search-discovery.md) — SEO and AEO
- [docs/pre-launch-checklist.md](pre-launch-checklist.md) — pre-launch checklist
- [tests/README.md](../tests/README.md) — testing guide
