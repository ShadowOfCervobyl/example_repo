# Infrastructure

The environments, how to set up the local one, how code reaches staging and
production, and the rules for each. Hosting, the database and monitoring are
phase-1 choices (`tech/tech-stack.md`); until then the deploy steps in the
workflows are placeholders. Infrastructure code (for example Terraform or the
host's config files) goes in this folder when a project adds it. The push rule
is in `AGENTS.md` (MUST NOT).

## Environments

| Environment | Runs                    | URL                     | Deployed                                         |
| ----------- | ----------------------- | ----------------------- | ------------------------------------------------ |
| Local       | any branch              | `http://localhost:3000` | `npm run dev`                                    |
| Staging     | the `staging` branch    | `<staging URL>`         | after CI passes on a push to `staging`           |
| Production  | a version tag on `main` | `<production URL>`      | after the release workflow for a tag, or by hand |

If the host offers a preview deploy per pull request, phase 1 adds a row:
previews use staging's settings and data.

## Local setup

Start with the [clean setup checklist](../docs/clean-setup.md). Use Git, Python
3.10+, Gitleaks and Semgrep 1.190.0 on PATH. The agent checks local readiness at
startup. Rerun `python3 -I -B scripts/ci/setup_check.py` after installing tools
or repairing hooks.

1. Install Node 24 (the version in `.nvmrc`) with npm 11.
2. `npm ci`: installs the packages and the git hooks.
3. Install the gitleaks command-line tool; `npm run verify` needs it
   (`npm run gitleaks` prints install commands when it is missing).
4. `npx playwright install chromium` for the end-to-end tests.
5. Copy `.env.example` to `.env.local` and fill in the values. The user does
   this; agents never read `.env.local` (`tech/security.md`).
6. `npm run dev` starts the app on port 3000.
7. `npm run verify` runs the fast checks; the pre-push hook runs it too.

Once phase 1 chooses a database, this section says how to run it locally and
which npm scripts migrate and seed it.

## Deploys

- Staging: `.github/workflows/cd-staging.yml` builds and deploys the commit
  after the CI workflow passes on a push to `staging`.
- Production: pushing a tag `v<major>.<minor>.<patch>` runs the release
  workflow, which writes the release notes; when it succeeds,
  `.github/workflows/cd-production.yml` deploys that tag. The same workflow can
  be run by hand with a version: that is also the rollback.
- Both deploy only when the repository variable `DEPLOY_ENABLED` is `true`: the
  first job of each checks `vars.DEPLOY_ENABLED == 'true'`. Until then every job
  in them is skipped, so they need no secrets.

To turn deploys on in phase 1 (CI changes need the user's approval):

1. Record the host in an ADR in `tech/decisions/`.
2. Replace the placeholder deploy step in both workflows with the host's step.
   Pin its action to a full commit SHA with the version in a comment, and pass
   event data to scripts through `env:` (`docs/git-and-ci.md`, CI).
3. Create the GitHub environments `staging` and `production` and add the secrets
   each workflow reads; optionally require a reviewer on `production`. The build
   jobs in `cd-staging.yml` and `cd-production.yml` name no environment, so they
   cannot read environment secrets: GitHub gives those only to jobs that
   reference the environment
   ([Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)).
   Before deploys are turned on, each build job needs its `environment:`, and
   both environments the same secret names (the production build reads `PROD_`
   names today); that is a CI change, so ask first (`docs/guardrails.md`).
4. Set the repository variable: `gh variable set DEPLOY_ENABLED --body true`.

## Secrets

Local values live in `.env.local`. Staging and production values live in the
host's secret store and in the GitHub environment secrets, one set per
environment; never in a file in the repo. Which files and variables count as
secret, and what to do when one leaks: `tech/security.md`.

## Staging

- Never production credentials or a copy of production data; seed data is made
  up.
- Payments, email and other providers run in test mode; email never reaches real
  users.
- Not public, so not indexed: protect it with the host's password or single
  sign-on. Once `robots.ts` exists, it also disallows crawling there
  (`tech/seo.md`).
- Migrations run here before production (`tech/data-model.md`).

## Releasing to production

Only approved public versions starting at v1.0.0 can deploy. Keep 0.x private.
See `docs/git-and-ci.md` for the required bump in every commit.

When the user says to release:

1. CI is green on `staging`, and the change works there.
2. Its migrations ran on staging.
3. Monitoring shows no open critical errors.
4. `main` is promoted to the tested `staging` commit (`docs/git-and-ci.md`),
   tagged `v<major>.<minor>.<patch>`, and the tag is pushed.
5. After the deploy, walk through the critical journeys on production.

To roll back, run the production deploy workflow by hand with the previous tag.
Migrations that add before they remove (`tech/data-model.md`) keep the previous
version working against the new schema.

## Monitoring

Phase 1 records the choice in `tech/tech-stack.md`, with an ADR, and fills in
here where each tool lives (requirements: `tech/architecture.md`, Errors and
observability).

| What                    | Tool     | Where    |
| ----------------------- | -------- | -------- |
| Errors                  | `<tool>` | `<link>` |
| Performance, Web Vitals | `<tool>` | `<link>` |
| Uptime                  | `<tool>` | `<link>` |
| Logs                    | `<tool>` | `<link>` |

Use AUTH_URL and AUTH_SECRET for the example auth adapter. A configured
production workflow maps its protected PROD_AUTH_SECRET to AUTH_SECRET. Set
values in the environment, never in the template. The sample app does not
require credentials.
