# Contributing

Thank you for contributing. This guide covers everything needed to contribute effectively.

**Required reading before contributing:**
1. `docs/development-plan.md` — the binding implementation contract
2. `CLAUDE.md` — project memory and commands
3. `NAMING_CONVENTIONS.md` — all naming rules

---

## Ground Rules

- **Read the development plan first.** `docs/development-plan.md` governs every implementation.
- **One thing per PR.** Focused, scoped pull requests only.
- **Tests are required.** Every PR ships with tests for the behavior it adds or changes.
- **No secrets in code.** Never commit credentials, tokens, or keys — use `.env.local`.
- **No hook bypasses.** Never `--no-verify` on commit or push — fix the failing hook.
- **No eslint-disable.** Fix the code; do not silence the linter without human approval.
- **80% coverage floor.** Never lower the coverage threshold.
- **Ask before big changes.** Open an issue before large refactors or new dependencies.

---

## Branching Strategy

Long-lived branches — `main` and `staging` are always required:

| Branch | Status | Purpose |
| ------ | ------ | ------- |
| `main` | **Required** | Production — merge from `staging` only |
| `staging` | **Required** | Integration; PR target before production |
| `development` | Optional | Daily feature work when team size warrants a third long-lived branch |

Short-lived topic branches (branch from `development` if it exists, otherwise from `staging`):

| Type | Pattern | Example |
| ---- | ------- | ------- |
| Feature | `feat/FEAT-NNN-kebab-name` | `feat/FEAT-012-user-auth` |
| Bug fix | `fix/FIX-NNN-kebab-name` | `fix/FIX-007-login-redirect` |
| Chore | `chore/kebab-name` | `chore/upgrade-dependencies` |
| Docs | `docs/kebab-name` | `docs/update-api-reference` |
| Refactor | `refactor/kebab-name` | `refactor/extract-auth-utils` |

Delete topic branches after merge.

---

## Commit Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/).

```
<type>(<scope>): <imperative short summary>

[optional body — explain WHY not WHAT]

[optional footer — CLOSES #NNN, BREAKING CHANGE: ...]
```

**Types:** `feat` | `fix` | `docs` | `style` | `refactor` | `test` | `chore` | `perf` | `ci`

```bash
# Good
feat(auth): add Google OAuth login
fix(dashboard): correct revenue calculation for zero values
test(auth): add unit tests for token refresh flow
chore(deps): upgrade to Next.js 16

# Bad
"fixing stuff"   "WIP"   "update files"   "misc changes"
```

---

## Pull Request Process

1. Open from a topic branch — never directly from `main` or `staging`
2. Run `npm run ci:pr` — full local pipeline parity before opening
3. Fill out the PR template completely — all checklist items
4. Link to the story or issue: `CLOSES #NNN`
5. All CI checks must pass
6. Request review from the relevant `CODEOWNERS`
7. One approving review required before merge
8. Squash merge to `staging` or `main`

---

## Quality Gates

| Gate | Command | When |
| ---- | ------- | ---- |
| Pre-commit | `npm run ci:commit` | Runs automatically via Husky |
| Pre-push | `npm run ci:push` | Runs automatically via Husky |
| Full parity | `npm run ci:pr` | Run manually before opening a PR |
| Remote CI | GitHub Actions | Runs on push and PR |

If a hook fails, fix the underlying issue. Never bypass with `--no-verify`.

---

## Code Standards

- Full naming rules: `NAMING_CONVENTIONS.md`
- Architecture rules: `tech/architecture.md`
- Design rules: `design/design-system-central.md`
- Security rules: `tech/security.md`
- Testing rules: `tests/README.md`

### Quick Reference

- Files and folders: `kebab-case`
- React components: `PascalCase` (file + export)
- Functions and variables: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE`
- Max file length: 300 lines
- Max function length: 50 lines

---

## Documentation Standards

- Update only the **canonical** file for a topic — see `docs/development-plan.md` § 11 for the canonical owner table.
- Link to canonical files rather than duplicating content.
- Update docs **after** behavior ships and CI is green — not before.
- Never create parallel implementation logs — use `docs/00-context/open-questions.md` for in-flight decisions.
- Keep `CLAUDE.md` current with any stack or convention changes.

---

## Getting Help

- **Issues:** Open a GitHub issue using the appropriate template
- **Docs:** Start at `docs/README.md`
