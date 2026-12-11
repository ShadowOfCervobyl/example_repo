# Security Program

> Security is human-owned. AI agents must **not** modify auth, payment, session,
> or data-access logic without explicit human review and approval. Read this
> file before writing auth, API, data handling, environment, or CI code.

---

## Security posture

1. **Treat AI-generated code as unreviewed junior code.** AI has a 25–70%
   vulnerability rate depending on model and context. Audit before shipping.
2. **Defense in depth.** Multiple layers — no single control is sufficient.
3. **Least privilege.** Users, services, and agents get only the permissions
   required for their task.
4. **Fail secure.** On error, default to denying access rather than allowing it.
5. **Shift left.** Catch security issues in local hooks and CI before they reach
   production.

### Security system prompt (use for every auth/API/data session)

> "You are a security-aware developer who avoids weaknesses in the code.
> Generate secure code that prevents top security weaknesses listed in OWASP Top
> 10 and CWE. Treat all user input as untrusted until validated. Default to
> denying access on error."

Research shows this framing reduces AI-generated vulnerability rates by 47–56%.

---

## OWASP Top 10 — reference for code review

Every code review touching auth, data access, or APIs must check against:

| #   | Category                  | Concrete check                                                      |
| --- | ------------------------- | ------------------------------------------------------------------- |
| A01 | Broken Access Control     | Auth in middleware; no client-side-only guards; RLS verified        |
| A02 | Cryptographic Failures    | Secrets never in code; HTTPS everywhere; strong JWT entropy         |
| A03 | Injection                 | Parameterised queries only; Zod on all inputs; no eval()            |
| A04 | Insecure Design           | Threat model per feature; RLS tested; rate limiting present         |
| A05 | Security Misconfiguration | CORS explicit; CSP headers set; error details not leaked            |
| A06 | Vulnerable Components     | npm audit in CI; no known CVEs; Dependabot enabled                  |
| A07 | Auth Failures             | Session in DB not JWT; token rotation; no account-exists disclosure |
| A08 | Data Integrity Failures   | Package verification before install; signed releases                |
| A09 | Logging Failures          | No PII in logs; auth failures logged; structured JSON logs          |
| A10 | SSRF                      | Validate redirect targets against allowlist; no open redirects      |

---

## CWE taxonomy — highest-risk AI-generated vulnerabilities

| CWE     | Name                                         | Prevention                                                                 |
| ------- | -------------------------------------------- | -------------------------------------------------------------------------- |
| CWE-306 | Missing Authentication for Critical Function | Auth check on every protected route and action                             |
| CWE-94  | Code Injection                               | No `eval()` or dynamic code execution; sandbox if required                 |
| CWE-78  | OS Command Injection                         | Never pass user input to shell commands                                    |
| CWE-434 | Unrestricted File Upload                     | Validate MIME type server-side; enforce size limits; never trust extension |
| CWE-190 | Integer Overflow                             | Validate numeric bounds; use BigInt for financial values                   |
| CWE-89  | SQL Injection                                | Parameterised queries / ORM only; no string interpolation                  |
| CWE-79  | XSS                                          | React escapes JSX; never `dangerouslySetInnerHTML` without DOMPurify       |
| CWE-352 | CSRF                                         | SameSite cookies; CSRF tokens on state-mutating forms                      |

---

## Authentication and authorisation

### Rules

- Session / auth logic lives in `middleware.ts` only — do not add auth checks in
  individual components
- Never trust client-supplied user IDs — always derive identity from the session
- Admin routes must use role-based middleware guards — no client-side admin
  checks
- OAuth tokens: never log, never store in client state, never expose in URLs
- JWT secrets: minimum 256-bit entropy; rotate on suspected compromise
- On any auth error: return a generic message — never disclose whether an
  account exists

### RLS testing protocol

After any database or auth change, manually verify row-level security:

1. Open two incognito browser windows
2. Log in as User A in window 1; log in as User B in window 2
3. Attempt to access User A's data from User B's session (direct URL, API call,
   etc.)
4. Verify the response is 403 or empty — never User A's data
5. Document the test result in the PR as:
   `RLS: verified — User B cannot access User A's [resource]`

**AI confidently lies about RLS working.** Always manually test.

---

## Secrets and environment variables

- All secrets in `.env.local` (gitignored) — never hardcoded, never committed
- Client-side variables must be prefixed `NEXT_PUBLIC_` — never put secrets here
- Rotate secrets via the hosting provider's secrets manager, not by editing code
- Gitleaks runs in `npm run ci:push` (pre-push hook) and in CI on every push and
  PR; requires Gitleaks CLI locally (skips gracefully if not installed)
- If a secret is committed accidentally: rotate immediately, then purge from Git
  history

---

## Input validation and sanitisation

- All user input validated **server-side** with Zod — client-side is UX only
- Parameterised queries / ORM — no string interpolation in SQL
- XSS: never `dangerouslySetInnerHTML` without sanitising with DOMPurify
- File uploads: validate MIME type server-side, enforce size limits, never trust
  extension alone
- Redirect targets: validate against an allowlist — never redirect to a
  client-supplied URL directly
- Integer overflow: validate numeric bounds; never trust client-sent `id` for
  financial values

---

## API security

Every API route or server action must:

1. Authenticate the request (verify session or token)
2. Authorise the action (confirm permission for this specific resource)
3. Validate input with Zod before any data access
4. Handle errors gracefully — no stack traces or DB errors to clients
5. Return appropriate HTTP status codes
6. Apply rate limiting on user-facing endpoints

```ts
const session = await getSession();
if (!session?.user) {
  return Response.json({ error: "Unauthorised" }, { status: 401 });
}
const body = InputSchema.safeParse(await req.json());
if (!body.success) {
  return Response.json({ error: "Invalid input" }, { status: 422 });
}
```

### HTTP security headers (configure in `next.config.js` or middleware)

```
Content-Security-Policy: default-src 'self'; script-src 'self'; ...
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

### CORS

Configure CORS explicitly — no wildcard `*` in production for credentialed
requests. Allowlist specific origins per environment.

---

## Payment and webhook security

For every webhook handler:

1. Verify the webhook signature before processing any payload
2. Log every webhook event with: type, timestamp, idempotency key, outcome
3. Idempotently handle duplicate delivery
4. Manual test checklist before going live:
   - [ ] Payment created (success)
   - [ ] Payment failed (card declined)
   - [ ] Payment cancelled
   - [ ] Refund issued
   - [ ] Production webhook verified end-to-end

**AI cannot reliably generate correct webhook verification logic.** Always
human-review.

---

## Dependency security and supply chain

- `npm audit` runs in CI — high or critical severity fails the build
- **Before `npm install`**: verify the package name on npmjs.com — AI can
  hallucinate package names (slopsquatting creates malicious lookalikes)
- No packages with known CVEs in production
- Dependabot enabled for automated security patch PRs
- Lock file (`package-lock.json`) committed to Git

### SAST tools (integrate in CI)

| Tool                        | Purpose                                                             |
| --------------------------- | ------------------------------------------------------------------- |
| **Gitleaks**                | Secret scanning in `ci:push` and on every push/PR in CI             |
| **npm audit**               | Known CVE scanning on every CI run                                  |
| **Snyk**                    | Deep dependency vulnerability scanning (recommended for production) |
| **SonarQube** or **CodeQL** | Static analysis for code injection and security anti-patterns       |

---

## Secret scanning (Gitleaks)

Gitleaks runs as the first step in `npm run ci:push` and as the first CI job on
every push and PR.

```bash
# Local (part of ci:push — requires Gitleaks CLI, skips if not installed)
npm run gitleaks

# CI (every push and PR)
gitleaks detect --source . --redact
```

False positives: add `# gitleaks:allow` with a justification comment — never
disable globally.

---

## AI-generated code security checklist

Before shipping any AI-generated code:

- [ ] No hardcoded secrets, tokens, API keys, or passwords
- [ ] No `eval()` or dynamic code execution
- [ ] No unvalidated user input reaching DB queries, file paths, or shell
      commands
- [ ] No CORS misconfiguration
- [ ] Auth guard on every protected route and action
- [ ] Error messages do not leak internal state
- [ ] Rate limiting on user-facing endpoints
- [ ] No unnecessary new dependencies (verified on npmjs.com)
- [ ] RLS manually tested if DB involved
- [ ] Gitleaks scan passes

---

## Database security

- Row-Level Security (RLS) where supported — manually tested with two users
- Application role has minimum required privileges
- Parameterised queries through the ORM — no raw SQL from user input
- Sensitive fields (PII, tokens) encrypted at rest
- Database credentials never in application code or Git

---

## Logging and observability

Adopters wire SDKs at **M-OBS** — see `docs/template-customization.md`. **No
outbound telemetry when observability env keys are empty.**

- Never log: passwords, tokens, session IDs, PII, payment card data
- Log at error level: auth failures, validation rejections, unexpected server
  errors
- Structured logs (JSON) only
- Stack traces to server logs only — never to clients
- Audit log: admin actions, role changes, payment events

---

## Incident response

Operational runbook: `docs/runbooks/incident-response.md`.

1. Rotate all affected secrets immediately via the hosting provider
2. Invalidate all active sessions if auth is involved
3. Assess impact using logs and audit trail
4. Patch and deploy
5. Document in `docs/memory/gotchas.md` — what happened, affected scope, fix
   applied
6. Review and tighten the control that allowed the issue

---

## Related

- `docs/template-customization.md` § M-OBS — observability milestone
- `docs/development-plan.md` § 6 — security in the per-implementation checklist
- `tech/architecture.md` — trust boundaries and system design
- `tech/api-spec.md` — API contracts and auth requirements
- `.github/workflows/ci.yml` — Gitleaks and audit jobs
