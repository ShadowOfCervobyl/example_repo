# Git and CI

How a commit reaches production: the git hooks, the branch flow, pull requests,
CI, deploys and branch protection. The push rule is in `AGENTS.md` (MUST NOT):
agents commit on feature branches, never straight to `staging` or `main`, and
push, merge, deploy or publish only when the user says so. Branch names and the
commit format: `docs/workflow.md`.

## Hooks

`npm ci` installs the hooks (Husky). They run on every commit and push.

| Hook       | Runs                                        | What it checks                                                    |
| ---------- | ------------------------------------------- | ----------------------------------------------------------------- |
| pre-commit | `npx lint-staged`, then `npm run typecheck` | Prettier and ESLint on the staged files; types across the project |
| commit-msg | `node scripts/check-commit-msg.mjs`         | the commit message format (`docs/workflow.md`)                    |
| pre-push   | `npm run verify`                            | every fast check that `scripts/verify.mjs` lists, one line each   |

When a hook fails, read the finding, fix the cause and commit or push again.
`npm run verify:full` runs the slower checks too (`AGENTS.md`, Commands); it is
not a hook, so run it before a pull request and for user-facing or cross-module
changes.

## Branch flow

1. A feature branch starts from `staging`, the default branch of a project's
   repository (`docs/start-a-new-project.md`, `docs/workflow.md`).
2. A pull request takes it into `staging`. CI must pass; the branch is squash
   merged into one commit. Its subject is the pull request title, or the only
   commit's subject when the branch has one commit, so both follow the commit
   format.
3. `staging` deploys after CI passes on it (`infra/README.md`).
4. To release, `main` is promoted to the tested `staging` commit through a pull
   request from `staging` into `main`, merged with a merge commit, and the merge
   commit is tagged `v<major>.<minor>.<patch>`.
5. The tag deploys to production (`infra/README.md`).

Promotion uses a merge commit, never squash or rebase: those copy the commits
under new IDs, so `main` and `staging` drift apart and later promotions can
conflict. A fix for production takes the same path, through `staging`.

## Pull requests

Pushing, opening a pull request and merging each wait until the user says so.

1. Bring the branch up to date with `staging`: rebase it before its first push;
   once it is pushed, merge `staging` into it instead, because pushed history is
   never rewritten (`AGENTS.md`).
2. Run `npm run verify:full`.
3. Push, then open the pull request into `staging`:
   `gh pr create --base staging --title "<type>(<scope>): <summary>" --body-file <file>`,
   where the body is the filled-in `.github/PULL_REQUEST_TEMPLATE.md`.
4. Review your own diff first, then ask for review; `.github/CODEOWNERS` names
   the owners of each path.
5. Merge with `gh pr merge <number> --squash --delete-branch` once CI passes and
   the review is done.

## Promote to main

The release checklist is in `infra/README.md` ("Releasing to production"). The
git steps, when the user says to release:

1. `gh pr create --base main --head staging --title "chore(release): v<version>" --body "<what is in it>"`
2. When CI passes, merge it with a merge commit, only if `staging` is still the
   commit you tested:
   `gh pr merge <number> --merge --match-head-commit <tested sha>`.
3. When CI passes on `main`, tag the merge commit and push the tag:
   `git fetch origin`, `git tag v<version> origin/main`,
   `git push origin v<version>`.

## CI

`.github/workflows/ci.yml` runs on every push to `main` and `staging`, on every
pull request, and by hand: `gh workflow run ci.yml --ref <branch>`. A new push
to a pull request cancels its older run; a later run never cancels a push or a
manual run. Each job reports a check under its name in the table, and every job
must pass.

GitHub reports a job that an `if:` condition skips as a success, even when a
ruleset requires it. So only lighthouse has a condition: it runs on pull
requests and manual runs, because a push to `staging` or `main` carries a change
that its pull request has already measured. A push run shows it as skipped. Any
other skipped job is a fault in the workflow.

| Job                | Runs                                                                                                                                                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| secrets            | `npm run gitleaks`: gitleaks over the git history and the working tree; fails when gitleaks is missing                                                                                                                  |
| audit              | `npm audit --audit-level=high` (`tech/security.md`)                                                                                                                                                                     |
| quality            | `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run check:ui`, `npm run tokens:check`, `npm run check:tests` against the base of the change, and the commit-msg check on every commit since that base |
| unit and coverage  | `npm run test:coverage`, with the coverage thresholds (`docs/testing.md`)                                                                                                                                               |
| integration        | `npm run test:integration`                                                                                                                                                                                              |
| dead code          | `npm run deadcode` (knip)                                                                                                                                                                                               |
| smoke e2e with axe | `npm run test:e2e:smoke`: the Playwright smoke specs, axe inside (`design/accessibility.md`)                                                                                                                            |
| build              | `npm run build`                                                                                                                                                                                                         |
| docs check         | `npm run check:docs`                                                                                                                                                                                                    |
| workflow lint      | actionlint over every workflow in `.github/workflows/`, with shellcheck on their scripts                                                                                                                                |
| lighthouse         | pull requests and manual runs only: Lighthouse on the production build against each URL in `.lighthouserc.json`; each lab budget in `tech/performance.md` is an error                                                   |

The base of the change: for a pull request, the commit where it leaves its base
branch; for a push, the previous tip of the branch; for a manual run, a new
branch or a push after a force push, the commit where `HEAD` leaves `main`.

CI needs no secrets. In every workflow the `GITHUB_TOKEN` is read-only, except
in the release's publish job, which writes the release. Every action is pinned
to a full commit SHA with its version in a comment, and event data reaches a
script only through `env:`, never as `${{ }}` inside `run:`. CI downloads
gitleaks and actionlint from their GitHub releases and checks their SHA-256 sums
against the values in `ci.yml`. Dependabot does not update these two tools:
raise the version and the sum there by hand.

A finding in CI is fixed the same way as on your machine: run the same script
locally, fix the cause, push again. Changes to the workflows need the user's
approval (`docs/guardrails.md`).

## Deploys

Deploys run from their own workflows: staging after CI passes on `staging`,
production from a version tag or a manual run, which is also the rollback. Both
run only when the repository variable `DEPLOY_ENABLED` is `true`
(`vars.DEPLOY_ENABLED` in the workflows), and phase 1 turns them on. Triggers,
secrets and the steps: `infra/README.md`.

## Dependabot

Version updates open pull requests against `staging` (`target-branch: staging`
in `.github/dependabot.yml`), so they take the same path as any change. Their
commit messages start with `build(deps):`, `build(deps-dev):` or `ci(deps):`, so
they pass the commit-msg check. What is grouped, the cooldown and how often:
`tech/security.md` (Dependencies). Security updates always target the default
branch, and the settings in `.github/dependabot.yml` do not apply to them: with
`staging` as the default they take the same path. In a repository whose default
is still `main`, they would skip `staging`, so leave them off there and fix an
alert on a branch from `staging`.

## Branch protection

A repository made from this template does not inherit its rulesets.
`docs/start-a-new-project.md` creates them: no direct pushes, force pushes or
deletion on `main` and `staging`; `staging` takes squash merges and `main` merge
commits; once CI has run, both require its checks.
