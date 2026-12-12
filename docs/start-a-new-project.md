# Start a new project

The steps that turn this template into a project's own repository, done once
before phase 0. They need admin rights on the new repository, so the user runs
them, or tells an agent to run each one. Then phase 0 starts
(`docs/development-plan.md`). Step 6 waits for the first real screen, in
phase 2.

You need the GitHub CLI, signed in (`gh auth status`), and the local tools in
`infra/README.md` (Local setup).

## 1. Create the repository

```bash
gh repo create <owner>/<repo> --template <template-owner>/<template-repo> --private --clone
cd <repo>
git push origin main:staging
gh repo edit <owner>/<repo> --default-branch staging
```

- Choose `--public` or `--private` now. Rulesets (step 2) work in public
  repositories on every GitHub plan, but in private ones only with GitHub Pro,
  Team or Enterprise Cloud.
- The new repository starts with one commit on `main`, without the template's
  history or other branches. The push creates `staging` at the same commit.
- `staging` becomes the default branch, so clones, pull requests and Dependabot
  start from it; `main` only receives promotions and carries the release tags
  (`docs/git-and-ci.md`).
- Set up your machine as `infra/README.md` (Local setup) says, until
  `npm run verify` passes.

## 2. Protect main and staging

Template generation does not carry over server settings. After the first staging
push inspect all jobs, including Lighthouse, the advisory check, native builds,
full verification and the final staging gate. Apply the main ruleset using
repository admin access.

```bash
REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
gh api --method POST "repos/$REPO/rulesets" --input .github/main-rules.json
gh api "repos/$REPO/rulesets" --jq '.[].name'
```

The main rule requires the GitHub Actions check named staging verified and
blocks deletion and non-fast-forward updates. Grant no bypass. Protect staging
against deletion and force pushes. In a team require a reviewed pull request
targeting staging and the delivery verified check. Never require a new merge
commit on main. If the repository plan cannot enforce checks, record the gap and
restrict promotion to an authorized maintainer who runs the gate manually. See
`docs/git-and-ci.md`.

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

Work on a branch from `staging`, for example `chore/project-setup`.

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
