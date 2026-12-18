# Agent-ready project template

A starting point for a web app, mobile app, landing page or full product built
with AI coding agents. It holds the rules the agents follow, the checks that
enforce those rules, and templates to define the product and its design before
any code. The default stack is Next.js (App Router), TypeScript, Tailwind CSS on
design tokens, Vitest and Playwright; a project can replace it through an ADR.

## What you get

- One rule file for every agent, `AGENTS.md`. Each tool reaches it directly or
  through `CLAUDE.md` or a short pointer file (`docs/agent-tools.md`).
- A plan from idea to launch in six phases, each ending in a gate
  (`docs/development-plan.md`), and a definition of done with 14 items
  (`docs/definition-of-done.md`).
- Templates for the product (`product/`), filled in with the user in phase 0.
- One design token system for every surface (`design/`).
- Checks behind the rules: `npm run verify` runs lint, types, formatting, unit
  tests with coverage, docs, test, UI, token, dead code and secret checks. The
  pre-push hook runs them; the pre-commit hook lints the staged files and checks
  types. CI runs them on pull requests and on pushes to `staging` and `main`
  (`docs/git-and-ci.md`).
- Agent skills in `.agents/skills/`, linked from `.claude/skills`.

## Start safely

Follow the [clean setup checklist](docs/clean-setup.md) for every new copy.
Agent startup reports missing tools and hooks. You can run the same check before
installing dependencies with `python3 -I -B scripts/ci/setup_check.py`.

Before installing, inspect the source and verify the revision with the
maintainer. Use Node 24, Python 3, Git, Gitleaks and Semgrep 1.190.0 on PATH.
Install the scanner in an isolated environment, for example with
`uv tool install semgrep==1.190.0`. Run npm ci in a trusted clone. Run npm run
skills:check and npm run security before work.

Read [the agent checklist](docs/agent-gates.md) for the UI model check,
plain-language consent and the joint design review. The
[approval guide](docs/gam-approval.md) explains how the person asking for work
authorizes a particular patch. The
[research and migration report](docs/research/agent-governance.md) explains the
47 profiles, tested decisions and limitations. The weekly workflow reports
changes only. Before committing, follow
[the ARTEX evidence guide](docs/assessment.md). Every project needs a fresh
scope decision. The agent reports the evidence status at startup. An approved
exemption remains valid while scope and exposure match. Applicable projects
require a privately issued, independently verified closure for the exact tree.

## Quick start

Use a trusted Git clone with the tools listed above and npm 11.

```bash
npm ci            # install the packages and the git hooks
npx playwright install chromium
python3 -I -B scripts/ci/setup_check.py
npm run dev       # start the app on http://localhost:3000
npm run verify    # run the fast checks
```

The full local setup, including the Playwright browser and the env file, is in
`infra/README.md`. To start a new project from this template, follow
`docs/start-a-new-project.md`.

## Where things live

| Path              | What it holds                                                               |
| ----------------- | --------------------------------------------------------------------------- |
| `AGENTS.md`       | the rules for agents and the index of every doc; start here                 |
| `docs/`           | how the work runs: plan, workflow, guardrails, git and CI, standards        |
| `product/`        | what to build, for whom, and how to measure it (phase 0)                    |
| `design/`         | design system, tokens, components, accessibility, UX                        |
| `tech/`           | architecture, stack, data model, API, security, performance, SEO, decisions |
| `infra/`          | environments, local setup, deploys                                          |
| `src/`            | the app                                                                     |
| `tests/`          | integration and end-to-end tests; unit tests sit next to the code           |
| `scripts/`        | the repository's checks and tools                                           |
| `.agents/skills/` | the agent skills                                                            |

To contribute, see `CONTRIBUTING.md`.

## Licence

MIT, copyright abyssLabs (`LICENSE`). Skills copied from other projects keep
their own licences (`THIRD_PARTY_NOTICES.md`). A project made from this template
chooses its own licence (`docs/start-a-new-project.md`).

## Agent startup

Read `AGENTS.md`. Supply the verified JSON from docs/agent-gates.md on stdin.
Run `npm run --silent agent -- --start` to load the mandatory contract and
select task skills. Keep project skills current with `docs/agent-tools.md`. See
`docs/platforms.md` for platform selection, `docs/observability.md` for signal
rules and `docs/definition-of-done.md` for completion evidence.
