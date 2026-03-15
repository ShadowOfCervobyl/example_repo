# Contributing to [PROJECT NAME]

Thank you for contributing! This guide covers everything you need to know to contribute effectively.

---

## Table of Contents

1. [Ground Rules](#ground-rules)
2. [Branching Strategy](#branching-strategy)
3. [Commit Conventions](#commit-conventions)
4. [Pull Request Process](#pull-request-process)
5. [Code Standards](#code-standards)
6. [Documentation Standards](#documentation-standards)
7. [Getting Help](#getting-help)

---

## Ground Rules

- **Read the docs first.** Check [`docs/03-development/`](docs/03-development/) before starting.
- **One thing per PR.** Keep pull requests focused and scoped.
- **Tests are required.** Do not submit PRs that break or reduce test coverage.
- **No secrets in code.** Never commit credentials, tokens, or keys — use `.env.local`.
- **Ask before big changes.** Open an issue or discuss in Slack before large refactors.

---

## Branching Strategy

We use **GitHub Flow** with environment branches.

```
main           ← production-ready code (protected)
  └── feat/FEAT-NNN-short-description   ← new features
  └── fix/FIX-NNN-short-description     ← bug fixes
  └── chore/short-description           ← tooling, deps, config
  └── docs/short-description            ← documentation only
  └── refactor/short-description        ← refactors without behavior change
```

### Branch Naming Rules

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feat/FEAT-NNN-kebab-name` | `feat/FEAT-012-user-auth` |
| Bug fix | `fix/FIX-NNN-kebab-name` | `fix/FIX-007-login-redirect` |
| Chore | `chore/kebab-name` | `chore/upgrade-dependencies` |
| Docs | `docs/kebab-name` | `docs/update-api-reference` |
| Refactor | `refactor/kebab-name` | `refactor/extract-auth-service` |

### Environment Branches

| Branch | Environment | Deployed via |
|--------|-------------|-------------|
| `main` | Staging | Auto on merge |
| `release/vX.Y.Z` | Production | Manual tag trigger |

---

## Commit Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/).

### Format

```
<type>(<scope>): <short summary>

[optional body]

[optional footer — CLOSES #issue, BREAKING CHANGE: ...]
```

### Types

| Type | When to Use |
|------|------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Refactor without feature/fix |
| `test` | Adding or updating tests |
| `chore` | Build process, deps, tooling |
| `perf` | Performance improvement |
| `ci` | CI/CD configuration |

### Examples

```bash
feat(auth): add Google OAuth login
fix(dashboard): correct revenue calculation for zero values
docs(api): document pagination parameters
chore(deps): upgrade to React 19
test(auth): add unit tests for token refresh flow
```

---

## Pull Request Process

1. **Open from a feature branch** — never directly from `main`
2. **Fill out the PR template** completely — all checklist items
3. **Link to the feature spec** — `Closes #NNN` or link to `docs/07-features/`
4. **All CI checks must pass** — lint, typecheck, tests
5. **Request review** from the relevant `CODEOWNERS`
6. **One approving review** required before merge
7. **Squash merge** — keep `main` history clean

### PR Title Format

```
feat(scope): short description (#issue)
```

---

## Code Standards

All conventions are documented in full at:
- [`NAMING_CONVENTIONS.md`](NAMING_CONVENTIONS.md) — naming rules
- [`docs/03-development/naming-conventions.md`](docs/03-development/naming-conventions.md) — code-level detail
- [`.cursor/rules/`](.cursor/rules/) — Cursor AI rules (also apply to humans)

### Quick Reference

- **Files & folders:** `kebab-case`
- **React components:** `PascalCase` (file + export name)
- **Functions & variables:** `camelCase`
- **Constants:** `SCREAMING_SNAKE_CASE`
- **Types & interfaces:** `PascalCase`
- **Boolean variables:** prefix with `is`, `has`, `can`, `should`
- **Event handlers:** prefix with `handle` or `on`
- **Max file length:** 300 lines — split if larger
- **Max function length:** 50 lines — extract if larger

---

## Documentation Standards

- Update relevant docs whenever you change behavior
- Log architectural decisions in [`docs/06-logs/decisions.md`](docs/06-logs/decisions.md)
- Log implementation session in [`docs/06-logs/implementation.md`](docs/06-logs/implementation.md)
- Keep `CLAUDE.md` current with any major stack/convention changes

---

## Getting Help

- **Slack:** `#dev` channel
- **Issues:** Open a GitHub issue using the appropriate template
- **Docs:** Start at [`docs/README.md`](docs/README.md)
