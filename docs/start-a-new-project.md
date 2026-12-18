# Start a new project

After the initial baseline, changing package identity, CODEOWNERS or shipped
skills requires docs/gam-approval.md and a fresh snapshot. Supply model
verification from docs/agent-gates.md at every start. Export a clean profile
before customization.

Before phase 0 the agent creating a GitHub project must install and verify its
protections. Template generation does not copy repository settings. This also
applies to exported profiles and projects created in the GitHub UI. Use an
authorized administrator's GitHub CLI session and Python 3.10+. Never put
administrator credentials in workflows or repository files.

## 1. Create the repository

Choose the approved name and visibility. For a private project:

```bash
REPO=OWNER/REPOSITORY
gh repo create "$REPO" --template TEMPLATE_OWNER/TEMPLATE_REPO --private
gh repo clone "$REPO"
cd "${REPO#*/}"
```

Wait for GitHub to finish importing the initial commit. If the checkout appears
empty, fetch origin and check out the initial branch. For existing clones set
`REPO` to the new repository's full owner/name. Check
`git remote get-url origin` before proceeding. Never use the template remote.

Follow the [clean setup checklist](clean-setup.md) in every new checkout. Agent
entry checks the local environment. Configure branch protections and project
evidence separately.

## 2. Protect main and staging

Run this from the new checkout before feature work. The first command checks the
target against origin. It creates a missing main or staging branch at the
initial default branch tip, leaves existing commits alone, installs missing
rulesets, sets staging as default and reads back the result. Repetition is safe.
The second command checks without making changes.

```bash
python3 -B scripts/ci/protections.py --apply "$REPO"
python3 -B scripts/ci/protections.py "$REPO"
git fetch origin
git remote set-head origin --auto
git switch staging
```

- Staging accepts up-to-date squash pull requests with resolved discussions and
  the GitHub Actions check `delivery verified`. Enable squash merging in
  repository settings. Teams should also require peer approval. The template
  permits a solo owner to merge after checks.
- Main requires `staging verified`. Promote the tested staging commit by
  fast-forward only. Both branches reject deletion and force pushes.
- Inspect the managed rules as an administrator. Neither permits bypass. Keep
  any stricter review requirements. The installer refuses conflicting managed
  rules rather than overwriting them.
- Stop and report the blocker if access, plan support, settings or verification
  are missing. Resolve the cause and repeat setup. Never relax the checks. If CI
  started before setup, rerun it after verification. Record the repository,
  default branch, verified rules and check results in the handoff.
- For web projects complete local setup in `infra/README.md`. Follow
  `docs/platforms.md` for exported targets.

## 3. Turn on Dependabot

```bash
gh api --method PUT "repos/$REPO/vulnerability-alerts"
gh api --method PUT "repos/$REPO/automated-security-fixes"
```

The first turns on dependency alerts and the dependency graph, the second
security updates. Security updates open pull requests against the default
branch, now `staging`; version updates are set in `.github/dependabot.yml`
(`tech/security.md`, Dependencies).

## 4. Make it yours

Work on a branch from `staging`, for example `chore/project-setup`. Plan each
commit's version increase before editing. Follow the version steps in
`docs/git-and-ci.md` even for this first setup commit.

1. Licence. This template is MIT-licensed, copyright abyssLabs; choose the
   project's own licence with whoever owns the project.
   - Open source: replace `LICENSE` with the chosen licence, your name or
     company and the year, and set `"license"` in `package.json` to its SPDX
     identifier, such as `"MIT"`.
   - Closed source: replace `LICENSE` with your own terms, or delete it, and set
     `"license": "UNLICENSED"` in `package.json`.
   - Unless the project belongs to the template's holder, keep the template's
     licence text: move it into `THIRD_PARTY_NOTICES.md` as the notice for the
     template, and point the lines there that name `LICENSE` at it. Keep the
     licence files in `.agents/skills/` either way.
2. Names. In `package.json`, set `name` (kebab-case) and `description`, then run
   `npm install` to update `package-lock.json`. Replace the template's title and
   first paragraph in `README.md`, the app name in the values of `.env.example`
   (names stay), the owners in `.github/CODEOWNERS` and the repository in
   `.github/ISSUE_TEMPLATE/config.yml`. Find what is left with
   `git grep -n -E 'your-org|your-project-name|\[(App Name|ORG|REPO)\]'`.
3. Run `npm run verify`, and `npm run verify:full` for a user-facing or
   cross-module change. Commit (`chore: set up the project`), then open a pull
   request into `staging` and promote `main` (`docs/git-and-ci.md`). This first
   round trip shows that the rulesets and CI work.

Deploys stay off until phase 1 chooses a host (`infra/README.md`).

## 5. Start phase 0

Add the first entry to `docs/memory/progress.md` (format:
`docs/context-and-memory.md`): setup done, next phase 0. Then start phase 0 in a
fresh session: `docs/development-plan.md` and the `product/README.md` hub.

## 6. Remove the demo with the first real screen

The home page is a demo of the tokens, icons and copy rules, with one analytics
event. It stays until phase 2 builds the first real screen; that change removes
it:

- `src/app/page.tsx`: the real screen replaces the demo content; delete the
  demo's copy (`home`, `feedback`) from `src/content/strings.ts`.
- `src/modules/feedback`: delete the module and its row in
  `tech/architecture.md` (Module map).
- `feedback_sent`: delete it from `src/lib/analytics/events.ts` and its row from
  `product/metrics.md`; `src/lib/analytics/analytics.test.ts` then tracks a real
  event.
- `tests/e2e/home.spec.ts`: rewrite it for the real screen. Do not delete it:
  with no spec, Playwright exits 1 and CI fails.
- `tests/integration/feedback-analytics.integration.test.tsx`: delete it in the
  same change as `src/modules/feedback` and add a real integration test; with
  none, `npm run test:integration` fails. `npm run check:tests` accepts a
  deleted test only when the code it covers goes with it: here, every
  `@/modules/<name>` it imports. If the new module is built from the demo's
  files, git may pair them as renames; then keep the test and point it at the
  new module.
- `tests/e2e/axe.ts` is not part of the demo; it stays.

When replacing starter surfaces update project skills and `docs/platforms.md`.
Run `npm run skills:sync` after reviewing the diff. Remove sample code and tests
only with their approved replacements. Keep the staging gate synchronized with
selected platform jobs.
