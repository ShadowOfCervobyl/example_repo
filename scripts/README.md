# Scripts

Repository checks and tools. Each `.mjs` script uses Node built-ins only,
exports its logic and `main(argv, io)` for tests, and has a test file next to
it. Shared helpers live in `scripts/lib/`.

| Script                 | Command                                        | What it does                                                                                                                                                                                                                                                                                       |
| ---------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check-commit-msg.mjs` | commit-msg hook, or `--range <from>..<to>`     | Conventional commit subject, subject length, blank line before the body                                                                                                                                                                                                                            |
| `check-docs.mjs`       | `npm run check:docs`, `-- --gate=product`      | Entry file sizes, tool pointers, repo paths, npm scripts, links, skills and the Skills list in `AGENTS.md`, file names, the Definition of done list, home paths, in the Markdown files git lists (tracked, or untracked and not ignored); the gate adds open `TODO(phase-0)` markers in `product/` |
| `check-tests.mjs`      | `npm run check:tests`                          | Markers that skip, focus or invert tests; deleted tests and lowered coverage thresholds since the merge-base with `origin/staging`                                                                                                                                                                 |
| `check-ui.mjs`         | `npm run check:ui`                             | Raw colours, px lengths and font stacks in `src/`; banned phrases in the UI strings file                                                                                                                                                                                                           |
| `build-tokens.mjs`     | `npm run tokens:build`, `npm run tokens:check` | Builds `src/styles/tokens.css` and `src/styles/tokens.ts` from `design/tokens/`; the check reports drift only                                                                                                                                                                                      |
| `gitleaks-local.mjs`   | `npm run gitleaks`                             | Secrets in the git history and in tracked or unignored files (gitleaks); fails when gitleaks is not installed                                                                                                                                                                                      |
| `verify.mjs`           | `npm run verify`, `npm run verify:full`        | Runs every fast check in order and keeps going: one PASS or FAIL line with seconds per check, then the output of the failing ones; `--full` adds integration tests, e2e and the build                                                                                                              |

## Findings

A check prints one line per finding,
`<file>[:<line>] <rule>: <message> Fix: <fix>`, then `<check>: ok` or
`<check>: <n> finding(s)`. Exit codes: 0 clean, 1 findings, 2 usage error.

## Adding a script

- Write the test first (`scripts/<name>.test.mjs`, starting with
  `// @vitest-environment node`) and watch it fail.
- Use ESM (`.mjs`) and Node built-ins. A new dependency needs human approval.
- Export the logic and `main(argv, io)`; end the file with
  `await runIfEntry(import.meta.url, main)` from `scripts/lib/cli.mjs`.
- Every finding says how to fix it.
- Add an npm script and a row to the table above.
