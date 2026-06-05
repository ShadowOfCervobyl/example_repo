# User Flow: Onboarding

> Covers the journey from landing page through first meaningful action.
> **Template example** — align with your `product/user-stories.md` at **M-P0**.
> Pencil paths are optional until you add `design/pencil/screens/*.pen`.

---

## Flow Overview

```
Landing Page
    │
    ▼
Sign Up (email / OAuth)
    │
    ▼
Email Verification (if email signup)
    │
    ▼
Step 1: Welcome + Profile Setup
    │
    ▼
Step 2: Key Preferences
    │
    ▼
Step 3: First Action Prompt (→ "First Value")
    │
    ▼
Dashboard (empty state → CTA to create first item)
```

---

## Step Details

### Landing → Sign Up

- **Trigger:** CTA button click
- **Decision point:** Email or OAuth (Google / GitHub)
- **OAuth path:** → directly to Step 1 (no email verification)
- **Email path:** → verify email → Step 1

### Step 1: Welcome + Profile

- Name field (pre-filled from OAuth if available)
- Optional: avatar upload
- **Skip allowed:** Yes
- **Progress:** 1/3

### Step 2: Preferences

- [List the 2–3 key preference questions]
- **Skip allowed:** Yes
- **Progress:** 2/3

### Step 3: First Action

- Present the core value action immediately
- Do NOT require setup to be complete before attempting first use
- **Progress:** 3/3 → 🎉 success state

### Empty State (Dashboard)

- Friendly illustration (see `design/pencil/screens/onboarding.pen`)
- Headline: "[What they can do first]"
- Primary CTA: "[Create first item]"

---

## Success Metric

> `onboarding_completed` event fires AND user completes first meaningful action
> within the same session

**Time to value target:** < 5 minutes from sign-up

---

## Error States

| Error                           | Where        | Handling                       |
| ------------------------------- | ------------ | ------------------------------ |
| Email already exists            | Sign up form | Show "Sign in instead?" prompt |
| OAuth failure                   | Sign up      | Clear error + retry option     |
| Verification email not received | Email verify | Resend button (1 min cooldown) |
| Network error                   | Any step     | Toast error + preserve state   |

---

## Accessibility Checklist

- [ ] Each step's form has proper `<fieldset>` + `<legend>`
- [ ] Progress indicator announced to screen readers
      (`aria-label="Step 1 of 3"`)
- [ ] OAuth buttons have descriptive accessible names
- [ ] Focus moves to first field of each new step automatically
