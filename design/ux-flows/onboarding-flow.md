# User flow: onboarding

> Template example: replace it in phase 1 with a flow for a critical journey in
> `product/prd.md`, aligned with `product/user-stories.md`. What a flow file
> holds: [ux-guidelines.md](../ux-guidelines.md#flows).

- Persona and job: `<persona>`, `<job to be done>`
- Entry point: the landing page. Outcome: the first meaningful action done.
- Success event: `onboarding_completed`, then the first meaningful action in the
  same session (`product/metrics.md`)
- Time to value target: under 5 minutes from sign-up
- Smoke spec: `tests/e2e/<journey>.spec.ts`

## Flow overview

```
Landing page
    │
    ▼
Sign up (email or OAuth)
    │
    ▼
Email verification (email sign-up only)
    │
    ▼
Step 1: Welcome and profile
    │
    ▼
Step 2: Key preferences
    │
    ▼
Step 3: First action prompt (first value)
    │
    ▼
Dashboard (empty state, action to create the first item)
```

## Step details

### Landing → sign up

- Trigger: the sign-up button
- Decision point: email or OAuth (Google, GitHub)
- OAuth path: straight to step 1, no email verification
- Email path: verify the email, then step 1

### Step 1: welcome and profile

- Name field, filled in from OAuth when available
- Optional: avatar upload
- Skip allowed: yes
- Progress: 1 of 3

### Step 2: preferences

- `<two or three preference questions>`
- Skip allowed: yes
- Progress: 2 of 3

### Step 3: first action

- Offer the core action at once
- Setup need not be complete before the first use
- Progress: 3 of 3, then the success state

### Empty state (dashboard)

- Illustration only if `product/brand.md` uses imagery
- Headline: `<what they can do first>`
- Primary action: `<create the first item>`

## Error states

| Error                           | Where        | Handling                             |
| ------------------------------- | ------------ | ------------------------------------ |
| Email already exists            | Sign-up form | Offer to sign in instead             |
| OAuth failure                   | Sign up      | Say what failed; offer a retry       |
| Verification email not received | Email verify | Resend button (1 minute cooldown)    |
| Network error                   | Any step     | Error message; the step's input kept |

## Accessibility

The rules are in [accessibility.md](../accessibility.md); for this flow:

- Each step's form uses a `fieldset` with a `legend`.
- The progress indicator is announced ("Step 1 of 3").
- OAuth buttons name the provider ("Sign up with GitHub").
- On each new step, focus moves to the step's heading.
