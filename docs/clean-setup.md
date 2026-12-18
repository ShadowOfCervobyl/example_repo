# Clean setup for a new copy

Use a trusted Git clone of the
[template](https://github.com/ShadowOfCervobyl/example_repo) or a
[profile export](platforms.md). A source ZIP lacks Git history, local
configuration and installed hooks. The profile exporter initializes its own
repository. Keep personal startup files, private reports, local evidence and
credentials out of the copy.

## Start here

Read the source before running a new checkout. From its root, run this
stand-alone check whenever you want a checklist of repairs, even before npm ci.

```sh
python3 -I -B scripts/ci/setup_check.py
```

A successful check exits with 0. An incomplete setup exits with 1 and lists what
to fix. Repeat the check after repairs. A source ZIP on its own cannot pass. If
the command cannot start, install Git and Python first. Use the same terminal or
agent environment that will run the hooks.

Agents run this check automatically at every
[verified start or resume](agent-gates.md). Use the normal preflight JSON on
stdin. The original, web, landing and combined profiles use
`npm run --silent agent -- --start`. Native profiles use
`node scripts/repo-skills.mjs --start`. The Node command also works before npm
dependencies are installed. Git and a working Python interpreter are needed to
verify repository policy. Missing core tools or invalid model evidence stop
entry. Other setup gaps leave instructions available for repair and read-only
review. Report the list to the initiator and recheck before implementation.

A slow or failed version probe counts as unconfirmed. The Semgrep probe allows
20 seconds for a cold start. Other version checks allow six. Check the version
commands below in the same environment and retry. Never suppress the gate.

The check uses local version commands and inspects hook files without running
them. It checks the browser executable or cache for web work and the selected
SDK for Apple exports. It never installs dependencies, edits Git configuration,
sources personal shell files, opens a browser, runs scans, contacts GitHub or
records approvals. It cannot see GUI-only environment changes or know what a
personal initialization script does. Run the tests and delivery gates below even
after a successful setup check.

## 1. Prepare the checkout

Use Git, Node 24.15 or a later Node 24 release, Python 3.10 or later, Gitleaks
and Semgrep 1.190.0. Choose Python 3.13 to match the tested environment. Run
these checks from the repository root in a terminal. If you also use a Git app,
check that its hooks can find the same tools.

```sh
git rev-parse --show-toplevel
git --version
node --version
python3 --version
gitleaks version
semgrep scan --disable-version-check --metrics=off --version
```

With [uv](https://docs.astral.sh/uv/concepts/tools/) installed,
`uv tool install semgrep==1.190.0` installs the pinned scanner in an isolated
environment. Check that the directory printed by `uv tool dir --bin` is on PATH.

For the original, web, landing and combined projects, use npm 11 and run the
following in a fresh clone after reviewing the source. Keep npm lifecycle
scripts and development dependencies enabled.

```sh
npm --version
npm ci
npx playwright install chromium
npm run skills:check
npm run security
```

For an iOS-only or macOS-only export, skip npm and browser setup. Use the
generated README. These projects use Git hooks directly. From each clone run
`git config --local core.hooksPath .githooks`. Native build checks require a Mac
with Xcode. Combined exports check both Apple SDKs. The unexported template does
not select an Apple target. Keep the generated profile.txt with its export.

For native-only projects run the same security checks as the hooks. The history
check starts with the first commit.

```sh
python3 -B scripts/ci/security.py
if git rev-parse --verify HEAD >/dev/null 2>&1; then
  gitleaks git --redact --log-opts=--all
fi
gitleaks dir --redact
```

## 2. Verify the three hooks

Run this check from the top of a trusted clone with a POSIX shell. It checks
installation without committing or pushing.

```sh
(
  set -eu
  test "$(git rev-parse --is-inside-work-tree)" = true
  if test -f package.json; then
    expected=.husky/_
    test "${HUSKY:-1}" != 0
    test -s .husky/_/h
  else
    expected=.githooks
  fi
  git config --show-origin --get core.hooksPath
  test "$(git config --get core.hooksPath)" = "$expected"
  for hook in pre-commit commit-msg pre-push; do
    test -x "$expected/$hook"
    test -s "$expected/$hook"
    if test -f package.json; then test -s ".husky/$hook"; fi
    printf '%s installed\n' "$hook"
  done
  printf 'Hook installation verified\n'
)
```

If any check fails, inspect the effective hook path and environment. Review
existing custom hooks with the owner before changing the path. Switching paths
can deactivate a team’s hooks. Record the previous value for rollback. For a
trusted web clone with dependencies already installed, `npm run prepare`
regenerates Husky’s local wrappers. Recheck before committing. Never disable
checks to resolve a setup problem.

[Husky loads per-user startup files](https://typicode.github.io/husky/how-to.html#startup-files)
before the hook body. A warning naming a missing version manager in a user’s
init.sh belongs to that computer. Guard optional tools with an executable check.
Do not copy someone else’s home directory paths or shell startup scripts.

## 3. Verify delivery

- Run `python3 -B -m unittest discover -s scripts/ci` to test policy behavior.
- For a web checkout with a staging baseline, run `npm run verify:full`. Run one
  suite at a time on busy machines. If a Git fixture times out under load, try
  `VITEST_MAX_WORKERS=2 npm run verify:full`. Investigate any repeat failure.
  Keep coverage and all assertions enabled.
- For an uncommitted export, follow the
  [first-commit instructions](platforms.md#export-one-profile). An initial web
  export without a remote staging ref uses
  `CHECK_TESTS_BASE=HEAD npm run verify:full` only after the unchanged bootstrap
  commit. Native exports use `python3 -B scripts/platforms/apple.py verify`.
- Every new project needs its own [ARTEX review](assessment.md). Check
  `python3 -I -B scripts/ci/assessment.py notice` and verify the actual
  candidate with `python3 -I -B scripts/ci/assessment.py staged`. Missing
  evidence must block delivery. Never reuse sample decisions.
- Set up [GitHub protections](start-a-new-project.md) in the new repository.
  Verify that the remote belongs to the new project first. Configure that
  project’s own Actions variables. Confirm the required checks pass on the
  target revision. Installed hooks alone cannot enforce server rules.

## Earlier verification of version 0.3.2

This record documents the original checklist tests. Each new copy must run its
own checks.

Checked on macOS with Git 2.54.0, Node 24.15.0, npm 11.12.1, Python 3.13.13 and
Semgrep 1.190.0 against commit `71db77c`. Tests ran locally. No new hosted
repository or GitHub settings were created.

| Check                     | Observation                                                                                                                                                                                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local startup             | Tested the usual terminal and a simulated GUI PATH. All three hooks reached their intended checks. A valid commit message passed without a mise warning.                                                                                                          |
| Clean Git clone           | Installed with npm ci and no personal Husky startup script. Confirmed the three wrappers and tested allowed and denied hook behavior.                                                                                                                             |
| Delivery controls         | The clone rejected a direct staging commit, invalid message, stale PM receipt and a push lacking project-specific ARTEX evidence.                                                                                                                                 |
| All five starter profiles | Landing, web, combined, iOS and macOS blocked missing ARTEX evidence, accepted a test-only bootstrap commit and staging push, and rejected an unauthorized feature push. Each temporary remote held only staging.                                                 |
| Policy and security       | All 63 policy tests, skill validation, Semgrep, Gitleaks and npm audit passed.                                                                                                                                                                                    |
| Full suite                | Five Git-intensive cases exceeded the original five-second timeout on the first run. A separate two-worker run with its own temporary directory passed all 13 checks, including browser tests and production build. No timeout or coverage threshold was changed. |
| Coverage                  | 89.33% lines, 89.24% statements, 91.87% functions and 84.73% branches.                                                                                                                                                                                            |

The five export tests used synthetic evidence in disposable projects and local
Git remotes. They did not perform an external assessment or validate other
operating systems. New projects still require their own tools, evidence and
hosted branch settings.
