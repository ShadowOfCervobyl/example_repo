# Documentation Compliance Checklist

> Verify template health (maintainer) or fork readiness (adopter). Manual greps
> only — no scripts required in template phase.

---

## Layer model

| Layer                 | Purpose                         | Examples                                                    |
| --------------------- | ------------------------------- | ----------------------------------------------------------- |
| **A — Policy**        | Generic rules any fork inherits | `development-plan.md`, `AGENTS.md`, `NAMING_CONVENTIONS.md` |
| **B — Placeholders**  | Adopter replaces at M0          | `product/PRD.md`, `[Project Name]`                          |
| **C — Adopter guide** | How to customize                | `template-customization.md`                                 |

---

## § Maintainer (template repo)

Before publishing a template release:

- [ ] Layer A has **no product-specific names** or real org URLs
- [ ] Layer B uses `[Project Name]`, `US-XXX`, `TBD` consistently
- [ ] Single convention: no barrel `index.ts` in policy docs
- [ ] Branches: `main` + `staging` (+ optional `development`) — not `develop` as
      production integration name
- [ ] App Router path: **`src/app/`** in CLAUDE, architecture, development-plan
- [ ] E2E files: `tests/e2e/*.spec.ts`
- [ ] Design CSS examples use `--token-*`, not `--color-text-primary`
- [ ] `development-plan.md` §11 skills-first + token efficiency present
- [ ] `template-customization.md` and this file linked from README + docs/README
- [ ] **Non-negotiable:** ESLint `--max-warnings 0` in `package.json` +
      lint-staged
- [ ] **Non-negotiable:** Husky hooks do not document `--no-verify` as an option
- [ ] **Non-negotiable:** governance docs forbid `--no-verify` with no
      exceptions

### Maintainer greps

```bash
rg "index\.ts" NAMING_CONVENTIONS.md docs/development-plan.md AGENTS.md CLAUDE.md
rg "\bdevelop\b" infra/ tech/architecture.md CONTRIBUTING.md
rg "app/" CLAUDE.md docs/development-plan.md README.md
rg "--color-text-primary" design/design-system-central.md .cursor/rules/design.mdc
rg -i "token efficiency|skills-first" docs/development-plan.md AGENTS.md
rg "Template status" README.md CLAUDE.md product/
test -f docs/template-customization.md
test -f docs/compliance-checklist.md
rg "no-verify" .husky/ docs/ AGENTS.md CLAUDE.md CONTRIBUTING.md
# Husky must NOT suggest bypass; only forbid:
rg "emergency.*no-verify|bypass.*no-verify" .husky/ && echo "FAIL: remove bypass hints from hooks"
rg '"lint".*max-warnings 0' package.json
```

---

## § Adopter (any fork)

After M0:

- [ ] `[Project Name]` replaced in Layer B files
- [ ] Approved vs Installed table in
      [template-customization.md](template-customization.md) reflects your repo
- [ ] Layer A kept unless stack changed (ADR)
- [ ] Milestones M-P0, M-D0 complete before M1 UI work

---

## § Template scaffold (shipped in template repo)

These ship with the bare template; adopters customize at the listed milestone:

| Item                           | Status  | Milestone to customize                            |
| ------------------------------ | ------- | ------------------------------------------------- |
| `src/app/` scaffold            | Shipped | M1 — copy, routes, metadata                       |
| `shared.types.ts` (no barrel)  | Shipped | M1 — add domain types                             |
| `ci:template` / `.template-ci` | Shipped | M4 — delete `.template-ci` for full gate          |
| `ci:verify-template` greps     | Shipped | Maintainer — extend `scripts/verify-template.mjs` |

## § Deferred implementation (adopter)

| Item                  | Milestone | Reference                 |
| --------------------- | --------- | ------------------------- |
| Sentry / PostHog SDKs | M-OBS     | template-customization.md |
| Full `ci:push` green  | M4        | development-plan.md §9    |
| `middleware.ts` auth  | M4        | tech/security.md          |

---

## Sign-off

| Role                         | Name | Date |
| ---------------------------- | ---- | ---- |
| Docs consistent (maintainer) |      |      |
| Fork M0 complete (adopter)   |      |      |
