# Staging Environment

**URL:** `https://staging.yourapp.com` **Branch:** `staging` **Deploy:**
Automatic on push to `staging` via Vercel

---

## Purpose

- Pre-production validation
- QA and manual testing
- Design reviews with stakeholders
- Integration testing against staging database

## Database

- Separate PostgreSQL instance from production
- Seeded with sanitized test data (no real user PII)
- Reset periodically by running `npm run db:seed -- --env=staging`

## Environment Variables

Set in **Vercel Dashboard → Project Settings → Environment Variables →
Staging**. Reference `.env.example` for all required variables.

Key staging-specific values:

- `NEXT_PUBLIC_APP_ENV=staging`
- `DATABASE_URL` → staging DB connection string
- `NEXTAUTH_URL=https://staging.yourapp.com`

## Access

Staging is password-protected. Ask @team-lead for the Vercel Edge Config
password.

## Do NOT:

- Use production database credentials
- Send real emails (use `EMAIL_PROVIDER=log` in staging)
- Process real payments (use Stripe test mode keys)
