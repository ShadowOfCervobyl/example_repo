# Security

How to keep secrets out of the code, validate input where it enters, control who
sees which data and keep dependencies safe. The rules agents must follow are in
`AGENTS.md`; changes that need the user's approval first are on the approval
list in `docs/guardrails.md`. What counts as secure for done: item 9 of
`docs/definition-of-done.md`.

## Secret env files

These env files hold secret values; they are never committed, and agents never
read them:

- `.env`
- `.env.local`
- `.env.*.local`
- `.env.production`
- `.env.staging`

`.gitignore` ignores all of them, and `.claude/settings.json` denies Claude Code
reads of them. The deny list is a guard, not a boundary; agents in every tool
follow the `AGENTS.md` rule. A change to this list changes `.gitignore`, the
deny list, the `AGENTS.md` rule and this section in the same commit.

`.env.example` is the only committed env file: every variable name with a
comment and a harmless example value, never a real one. Agents read it to learn
which variables exist.

- A new or renamed variable needs the user's approval; add it to `.env.example`
  in the same change.
- A `NEXT_PUBLIC_` variable is built into the browser bundle. Never put a secret
  in one.
- Staging and production values live in the host's secret store and in GitHub
  environment secrets (`infra/README.md`), never in a file.

## Secrets in code and history

- Never hard-code a secret, token or password, not even in a test or a comment.
  Tests use values that are plainly fake.
- `npm run gitleaks` scans the git history and the tracked and unignored files
  with the gitleaks command-line tool. It runs in `npm run verify`, so before
  every push, and the secrets job in CI scans again. Without the tool installed
  the check fails (`infra/README.md` says how to install it).
- A false positive: show the user the finding and, with their yes, add the
  fingerprint the check prints to `.gitleaksignore` at the repository root and
  give the reason in the commit message. Never turn the scan off.
- A secret that reached a commit is compromised, pushed or not. Rotate it at the
  provider first, then tell the user: removing it from pushed history is their
  call. Steps: `docs/runbooks/incident-response.md`.

## Trust boundaries

Input crosses a trust boundary where it reaches the server:

- route handlers: body, query string, route parameters, headers, cookies;
- server actions: arguments and form data (anyone can call a server action with
  any arguments, like a public endpoint);
- webhooks and responses from third-party APIs;
- uploaded files;
- text a language model returns.

At each boundary:

- Validate on the server against a schema: types, required fields, lengths,
  ranges, formats. Reject unknown fields. Checks in the browser are only for the
  user's convenience.
- The validation library is a phase-1 choice (`tech/tech-stack.md`). Until then,
  write the checks by hand inside the module, with tests for rejected input.
- The session decides who the user is. Never take a user id, role or price from
  the request.
- Query with parameters or the ORM's query builder; never build SQL by joining
  strings.
- Never pass input to `eval`, `new Function`, a shell command or a file path.
- Render input as React text. Use `dangerouslySetInnerHTML` only with HTML
  cleaned by a sanitiser the user approved, or for JSON-LD as `tech/seo.md`
  shows.
- Redirect only to a relative path or an origin on an allowlist.
- Uploads: check the size, and the type by content, not by file name; store them
  under generated names, outside the app's code.
- Errors: the client gets a status code and a plain message from
  `src/content/strings.ts` (`tech/api-spec.md`); stack traces and database
  errors go only to the server logs.

For done, list each boundary the change adds or touches with the file and line
that validates it.

## Access control

- Auth (sign-in, sessions, roles) is a phase-1 choice; every change to it needs
  the user's approval.
- Middleware may send signed-out users away from protected pages, but it is not
  the check. Every route handler, server action and module function that reads
  or changes a user's data checks the session and that this user may use this
  record. Deny by default.
- Load a user's records by id and owner together, never by id alone.
- Each protected endpoint has an integration test in `tests/integration/` with
  two users: user B asking for user A's record gets 403 or 404, never the data.
- Sign-in, sign-up and password reset answer the same way whether or not the
  account exists.
- Admin actions check the role on the server and write an audit log entry.
- Session cookies are `HttpOnly`, `Secure` and `SameSite=Lax`, and expire.
- Sign-in, sign-up, password reset and costly public endpoints have rate limits
  (`tech/api-spec.md`).

## Headers and CORS

Set the headers in `next.config.ts` (or in middleware when they need a nonce):

- `Content-Security-Policy`: start from `default-src 'self'`, add only the
  origins the app uses, and `frame-ancestors 'none'`;
- `Strict-Transport-Security` in production;
- `X-Content-Type-Options: nosniff`;
- `Referrer-Policy: strict-origin-when-cross-origin`;
- `Permissions-Policy` that turns off camera, microphone and location unless the
  app uses them.

CORS: same origin by default. Other origins come from an allowlist per
environment; never `*` on requests that carry credentials.

## Webhooks and payments

Payment, billing and webhook code needs the user's approval.

- Verify the signature on the raw body before parsing it; reject old timestamps.
- Handle each event once: store its id and skip repeats.
- Log the event type, id and outcome, never card or personal data.
- Use the provider's test mode on staging; test success, failure, cancellation
  and refund before going live.

## Logging

- Never log secrets, tokens, session ids, passwords, payment data or personal
  data beyond an internal user id.
- Log failed sign-ins, refused access, rejected input (field names, not values)
  and server errors, as structured JSON with a request id.
- Stack traces stay in the server logs.
- With the monitoring tool's variables empty, nothing leaves the server
  (`tech/architecture.md`).

## Dependencies

- `npm audit --audit-level=low` runs in the audit job in CI; run it before
  calling work done. Fix an advisory within the current major
  (`npm update <package>`, or an `overrides` entry in `package.json` until the
  parent package ships the fix). If only a major upgrade fixes it, or no fix
  exists, ask the user.
- Dependabot (`.github/dependabot.yml`) opens one grouped pull request a week
  for minor and patch updates of npm packages and one for GitHub Actions. A new
  version waits out a cooldown first, so a bad release is often pulled before it
  reaches the project: 3 days for an npm patch, 7 for an npm minor and for any
  Actions update. Security updates do not wait.
- Dependabot skips major npm updates: a major npm upgrade needs an ADR. Actions
  updates include majors, because runners drop old action runtimes and a new
  major is often the only release on the new one; merging one is a CI change, so
  it needs the user's approval (`docs/guardrails.md`).
- `package-lock.json` is committed, and CI installs with `npm ci`.
- A new package follows "Adding a package" in `tech/tech-stack.md`.

## Review

Before sign-off, the independent review (skill `independent-review`) answers
this for the changed code: "Explain the auth and data flow in the code we
changed. Where could user A see user B's data, or a secret leak?" Each finding
is fixed or recorded.

## Current advisory evidence

Run `npm audit --audit-level=low` and `python3 -B scripts/ci/advisories.py` on
each revision. The latter submits public package names and exact versions to
[OSV](https://osv.dev/) and checks each release against the npm registry. It
includes transitive, development, optional and bundled packages. Block on any
reported vulnerability, deprecated version, unknown source, missing response or
failed lookup. Keep private packages out of public queries. Configure an
approved internal equivalent before adding any. Never log credentials.

Check [GitHub advisories](https://github.com/advisories) and upstream release
notices when dependencies or infrastructure change. Triage affected versions,
CVE or GHSA identifiers, reachable behavior and fixes. Check the dependency
graph and Dependabot alerts. Remove or upgrade affected packages and rerun every
gate. A clean run describes the feeds and revision checked at that time. It
cannot certify the absence of unknown vulnerabilities.

## Mandatory local and hosted scans

Run npm run security before every commit and push. Gitleaks checks secrets, npm
audit checks reported package issues, the inventory check validates reviewed
skills, and Semgrep 1.190.0 checks committed rules for dynamic evaluation, DOM
HTML sinks, redirects, TLS settings and Python shell mode. Missing tools,
findings at any severity and errors block. Resolve issues and retest. Use no
suppression as a substitute for review. These focused rules cannot establish
absence of flaws. Independent authorization, privacy and dependency review
remain necessary. The CI job uses Python 3.12 on Ubuntu 24.04 with hash-locked
wheels, no SaaS login and metrics disabled. The aggregate gate requires its
success. Never run candidate code during review.
