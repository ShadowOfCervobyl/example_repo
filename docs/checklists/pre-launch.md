# Pre-Launch Checklist

> Run this checklist before every production release. Every item must be
> explicitly verified — not assumed. "I think it's fine" is not a valid response
> to any item on this list.

---

## Data Layer

- [ ] Correct data is being saved and retrieved — spot-check with real test data
- [ ] No test data, placeholder content, or `lorem ipsum` in production build
- [ ] All entities have correct relationships and constraints in the schema
- [ ] Migrations run successfully on a staging environment that mirrors
      production
- [ ] `npm run db:migrate` documented and tested — no manual SQL needed for
      deploy
- [ ] Sensitive fields (PII, tokens) are encrypted at rest

## Security

- [ ] `.env` and all secret files are in `.gitignore` — verified with
      `git status`
- [ ] No hardcoded secrets, tokens, or API keys anywhere in the codebase — run
      `npm run gitleaks` or Gitleaks CI job passes
- [ ] `npm audit` passes with no high or critical CVEs
- [ ] Row-Level Security (RLS) manually tested with two separate user accounts
      in incognito windows
- [ ] Auth checks present on every protected route and server action
- [ ] All protected routes return 401 / 403 (not 200 or redirect to data) for
      unauthenticated requests
- [ ] Error messages in the UI do not expose stack traces, DB errors, or
      internal IDs
- [ ] Rate limiting active on all user-facing API endpoints
- [ ] HTTP security headers configured: CSP, HSTS, X-Frame-Options,
      X-Content-Type-Options
- [ ] CORS explicitly configured — no wildcard `*` for credentialed requests
- [ ] SAST scan passed (Gitleaks + npm audit minimum; Snyk/CodeQL for
      production)

## Authentication

- [ ] OAuth flows tested end-to-end (login, logout, session expiry)
- [ ] Session invalidation works — logging out one session does not affect
      others
- [ ] Account recovery (password reset, magic link) tested end-to-end
- [ ] Admin routes inaccessible to non-admin users
- [ ] No information leakage on "account exists" flows

## Payments and Webhooks (if applicable)

- [ ] Webhook signatures verified before processing any payload
- [ ] Every webhook handler has structured logging with: event type, idempotency
      key, outcome
- [ ] Idempotent handling of duplicate webhook delivery tested
- [ ] Payment test checklist completed:
  - [ ] Payment created (success)
  - [ ] Payment failed (card declined)
  - [ ] Payment cancelled
  - [ ] Refund issued
- [ ] Production webhook endpoint configured (not test/staging)
- [ ] Financial calculations tested with edge cases (zero, fractional, max
      values)

## Performance

- [ ] Core Web Vitals measured with Lighthouse CI:
  - [ ] LCP ≤ 2.5s
  - [ ] CLS ≤ 0.1
  - [ ] INP ≤ 200ms
- [ ] No images missing `sizes` prop (Next.js `<Image>` requirement)
- [ ] Images in WebP or AVIF format
- [ ] No render-blocking scripts
- [ ] Bundle size within target (check with `npm run build` output)

## SEO and AEO

- [ ] Every public page has a unique `<title>` (50–60 chars)
- [ ] Every public page has a unique `<meta name="description">` (120–160 chars)
- [ ] `<link rel="canonical">` present on all pages
- [ ] Open Graph tags on all public pages: `og:title`, `og:description`,
      `og:image`, `og:url`
- [ ] Twitter Card meta present
- [ ] JSON-LD structured data validated with Google Rich Results Test
- [ ] `sitemap.xml` up-to-date and submitted to search consoles
- [ ] `robots.txt` correctly allows / disallows crawlers
- [ ] `hreflang` tags correct for all active locales
- [ ] Core Web Vitals pass (see Performance section)

## Accessibility

- [ ] Automated accessibility tests pass (`npm run test:a11y`)
- [ ] Manual keyboard navigation tested for all critical flows
- [ ] Screen reader tested for core flows (VoiceOver / NVDA)
- [ ] Color contrast verified for light and dark modes
- [ ] Focus management correct in all modals and dialogs

## Tests and Quality

- [ ] All CI checks green: secrets scan, audit, lint, typecheck, unit tests,
      integration tests, E2E
- [ ] Test coverage ≥ 80% (all metrics: lines, branches, functions)
- [ ] No `test.only`, `describe.only`, or `test.skip` in committed code
- [ ] E2E tests cover all critical user flows
- [ ] No placeholder TODO comments shipped to production

## Content and Copy

- [ ] All customer-facing strings reviewed against brand voice guidelines
- [ ] No placeholder text (`lorem ipsum`, `[placeholder]`, `TBD`) anywhere
- [ ] All error messages follow the pattern: what happened + what to do next
- [ ] All empty states have helpful messaging and a clear call to action
- [ ] Page titles, meta descriptions, and OG content match final copy

## Infrastructure

- [ ] Environment variables set correctly in production (not staging values)
- [ ] Database connection using production credentials and connection pool
- [ ] Monitoring and error tracking active (Sentry configured, alerts set)
- [ ] Analytics configured and verified sending events
- [ ] Backup and recovery procedure documented and tested
- [ ] CDN and caching configured correctly (no stale content risk)
- [ ] SSL certificate valid and auto-renewal configured

## Documentation

- [ ] `tech/tech-stack.md` reflects all production dependencies
- [ ] `tech/architecture.md` reflects any infrastructure changes
- [ ] The docs index in `AGENTS.md` names every doc, and nothing else
- [ ] `CLAUDE.md` reflects current stack and commands
- [ ] `ai/context/codebase-map.md` is current
- [ ] All ADRs written for decisions made during this release

---

## Sign-Off

| Area                | Verified by | Date |
| ------------------- | ----------- | ---- |
| Security            |             |      |
| Data / DB           |             |      |
| QA / Tests          |             |      |
| Product / Analytics |             |      |
| SEO / Content       |             |      |
| Infrastructure      |             |      |
| Final approval      |             |      |

---

_This checklist is a floor, not a ceiling. Add project-specific items as the
product evolves._
