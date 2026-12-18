# Git and CI

How a commit reaches production: the git hooks, the branch flow, pull requests,
CI, deploys and branch protection. The push rule is in `AGENTS.md` (MUST NOT).
Branch names and the commit format: `docs/workflow.md`.

## Version before every commit

Include the next version in the initial plan. Start from the latest staging tip.
Before committing any change, including docs, tests, reverts, merges or bot
updates, stage a higher MAJOR.MINOR.PATCH with the change. Never leave the bump
for a later commit. Use patch by default, minor for features and major for
breaking public changes. Recheck after rebasing. Keep each version unique along
the branch history. Git records the version, author, message and diff together.

- Web and combined projects run `npm version patch --no-git-tag-version` (or
  choose the intended version) and stage package.json and package-lock.json.
- Native-only exports use `git config core.hooksPath .githooks` on each clone.
  Increment and stage VERSION instead.
- Format changed files first. Review changes, run
  `node scripts/repo-skills.mjs --sync`, stage docs/skills-lock.json and run
  `python3 -B scripts/ci/version.py staged` before commit. The hook checks the
  index again and rejects a stale skill snapshot after formatting. CI checks
  every incoming commit against its parents and the proposed tip against the
  base. A new history starts with a valid initial version. Fast-forwarding the
  same tested SHA creates no new commit and needs no additional bump.

Keep 0.x private for tests, alpha, beta and closed-group MVPs. Only explicit
approval for the first public production release permits 1.0.0. Later versions
are public releases. Version changes alone do not authorize tagging or
deployment. Tag approved main commits with the matching vMAJOR.MINOR.PATCH.
Private 0.x tags create GitHub prereleases only. After tag verification the
release workflow uses GitHub CLI to generate notes from merged pull requests.
Production rejects them even on manual dispatch. Later public tags require
v1.0.0 in their ancestry.

## Hooks

`npm ci` installs the hooks (Husky). They run on every commit and push.

| Hook       | Runs                                                                      | What it checks                                                                       |
| ---------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| pre-commit | branch, version, lint, review, skills, security, ARTEX evidence and types | Prettier and ESLint on the staged files; types across the project                    |
| commit-msg | `node scripts/check-commit-msg.mjs`                                       | message format and feature acceptance before commit                                  |
| pre-push   | `npm run verify`                                                          | publication authority, ARTEX evidence, clean tree, catalog, security and fast checks |

When a hook fails, read the finding, fix the cause and commit again; push again
only as the push rule allows. `npm run verify:full` runs the slower checks too
(`AGENTS.md`, Commands); it is not a hook, so run it before completing any
change.

## Branch flow

Keep one local feature per prompt. Complete and retire it locally as described
in docs/agent-gates.md. The following PR workflow applies only to separately
approved remote publication. A bot proposal lacking a version bump or policy
approval must be recreated as a reviewed versioned change. Never exempt bots.

1. A feature branch starts from `staging`, the default branch of a project's
   repository (`docs/start-a-new-project.md`, `docs/workflow.md`).
2. A pull request takes it into `staging`. CI must pass; the branch is squash
   merged into one commit. Its subject is the pull request title, or the only
   commit's subject when the branch has one commit, so both follow the commit
   format.
3. Staging runs the complete workflow. Optional deployment remains separately
   configured.
4. Promote the exact successful staging SHA to main by fast-forward after
   authorization. Every fix, including an emergency fix, follows the same path.
   No feature or hotfix lands on main first.
5. Version tags and production deployment require separate release
   authorization.

## Pull requests

The push rule in `AGENTS.md` (MUST NOT) covers each step below.

1. Bring the branch up to date with `staging`: rebase it before its first push;
   once it is pushed, merge `staging` into it instead, because pushed history is
   never rewritten (`AGENTS.md`).
2. Run `npm run verify:full` and all selected platform suites.
3. Push, then open the pull request into `staging`:
   `gh pr create --base staging --title "<type>(<scope>): <summary>" --body-file <file>`,
   where the body is the filled-in `.github/PULL_REQUEST_TEMPLATE.md`.
4. Review your own diff first, then ask for review; `.github/CODEOWNERS` names
   the owners of each path.
5. Merge with `gh pr merge <number> --squash --delete-branch` once CI passes and
   the review is done.

## Promote to main

Use the mandatory ci skill. A green feature or pull request run cannot qualify a
commit for main. Run the following in the reviewed checkout. Use the actual
GitHub repository name and an authenticated GitHub CLI. Stop if staging moves or
the check fails.

```bash
set -eu
git fetch origin staging main
git switch staging
git merge --ff-only origin/staging
tested=$(git rev-parse origin/staging)
test "$(git rev-parse HEAD)" = "$tested"
git merge-base --is-ancestor origin/main "$tested"
export GITHUB_REPOSITORY=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
python3 -B scripts/ci/policy.py "$tested"
git push origin "$tested:refs/heads/main"
git fetch origin main
test "$(git rev-parse origin/main)" = "$tested"
```

Require successful staging push evidence within 24 hours. Rerun the staging push
workflow if evidence expires. Confirm main CI after the fast-forward. Record
SHA, run URL, job results and sign-off. Tag only on an explicit release request.

## CI

`.github/workflows/ci.yml` runs on every push to `main` and `staging`, on every
pull request, and by hand: `gh workflow run ci.yml --ref <branch>`. A new push
to a pull request cancels its older run; a later run never cancels a push or a
manual run. Each job reports a check under its name in the table, and every job
must pass.

Every job runs on staging and main. The daily scan on the default branch repeats
live checks. A failed, cancelled, skipped or missing job blocks the gate. Each
shell step streams output through the policy checker and fails for warnings,
reported skips and errors, even when the command exits successfully. The final
job verifies all expected job conclusions and check annotations with read access
to Actions and Checks. No result from another branch substitutes for staging.

| Job                                   | Runs                                                                                                                                                                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| secrets                               | `npm run gitleaks`: gitleaks over the git history and the working tree; fails when gitleaks is missing                                                                                                                  |
| audit                                 | All severities, OSV, registry deprecations and policy fixtures                                                                                                                                                          |
| quality                               | `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run check:ui`, `npm run tokens:check`, `npm run check:tests` against the base of the change, and the commit-msg check on every commit since that base |
| unit and coverage                     | `npm run test:coverage`, with the coverage thresholds (`docs/testing.md`)                                                                                                                                               |
| integration                           | `npm run test:integration`                                                                                                                                                                                              |
| dead code                             | `npm run deadcode` (knip)                                                                                                                                                                                               |
| smoke e2e with axe                    | `npm run test:e2e` runs every Playwright spec, axe inside (`design/accessibility.md`)                                                                                                                                   |
| build                                 | `npm run build`                                                                                                                                                                                                         |
| docs check                            | `npm run check:docs`                                                                                                                                                                                                    |
| workflow lint                         | actionlint over every workflow in `.github/workflows/`, with shellcheck on their scripts                                                                                                                                |
| lighthouse                            | Lighthouse on the production build against each URL in `.lighthouserc.json`; each lab budget in `tech/performance.md` is an error                                                                                       |
| Apple platforms                       | Compile the iOS simulator and macOS samples and run native behavior checks                                                                                                                                              |
| full verification                     | Clean install, all fast checks, integration, browser tests and production build                                                                                                                                         |
| ARTEX evidence                        | Validate independent closure for the exact tree or the initiator’s decision for the current scope and exposure. See docs/assessment.md.                                                                                 |
| semgrep                               | Offline code rules, hash-locked scanner, all findings block.                                                                                                                                                            |
| staging verified or delivery verified | Require all fifteen upstream results in the combined profile and clean logs. Only the staging push produces staging verified.                                                                                           |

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
locally, fix the cause, and push again as the push rule allows. Changes to the
workflows need the user's approval (`docs/guardrails.md`).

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

Agents must complete the setup in `docs/start-a-new-project.md` before phase 0.
The two policies live in `.github/main-rules.json` and
`.github/staging-rules.json`. CI runs the read-only verifier before issuing
either success gate. It checks the default branch, both branches and their
active GitHub rules. With admin access the verifier also checks the managed
rulesets and bypass lists. CI never installs rules or receives an admin
credential. Missing or unverifiable protections block the gate. Rerun the admin
setup after a settings change.

Each required job must supply successful step results. The only allowed skipped
step is uploading browser traces on a failed test when the tests actually
passed. Missing step evidence and an annotation page too large to inspect block
promotion.

The audit also checks the CI workflow's pinned action versions against the
[OSV GitHub Actions ecosystem](https://ossf.github.io/osv-schema/). Keep a full
commit pin and its matching release version comment when upgrading an action.
Review the pin against the publisher's release before merging. CI runs both
verification commands and lints the generated workflows.
