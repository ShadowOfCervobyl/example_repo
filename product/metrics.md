# Metrics, KPIs & Analytics Plan

**Purpose:** Define what we measure, why, and how to track it.

> **Layer B — Placeholder.** Event names and NSM at **M-P0**; SDK wiring at
> **M-OBS** (`docs/template-customization.md`). **Coverage** (Vitest %) ≠
> product KPIs.

---

## North Star Metric

**[Metric Name]** — [Definition]

> Example: _"Weekly Active Projects" — the number of projects with at least one
> meaningful user action in the last 7 days._

**Why this metric:** [It best represents value delivered to users because...]

---

## OKRs (Quarterly)

### Q[X] [Year] Objectives

**Objective 1:** [Ambitious goal] | Key Result | Current | Target | By |
|-----------|---------|--------|-----| | [KR 1] | [Baseline] | [Target] | [Date]
| | [KR 2] | | | |

**Objective 2:** [Goal] | Key Result | Current | Target | By |
|-----------|---------|--------|-----| | [KR] | | | |

---

## Core KPIs Dashboard

### Acquisition

| Metric            | Definition                        | Target | Frequency |
| ----------------- | --------------------------------- | ------ | --------- |
| Monthly Visitors  | Unique sessions to marketing site | [#]    | Weekly    |
| Signup Conversion | Visitors → Account created        | > [X]% | Weekly    |
| CAC               | Cost per acquired user            | < $[X] | Monthly   |

### Activation

| Metric                | Definition                               | Target    | Frequency |
| --------------------- | ---------------------------------------- | --------- | --------- |
| Time to First Value   | Time from signup to first success moment | < [X] min | Weekly    |
| Onboarding Completion | % completing all onboarding steps        | > [X]%    | Weekly    |

### Retention

| Metric          | Definition                          | Target | Frequency |
| --------------- | ----------------------------------- | ------ | --------- |
| Day 1 Retention | Users returning after first session | > [X]% | Weekly    |
| Day 7 Retention | Users returning in week 1           | > [X]% | Weekly    |
| MRR Churn       | Monthly churn on paid plans         | < [X]% | Monthly   |

### Revenue

| Metric  | Definition                | Target   | Frequency |
| ------- | ------------------------- | -------- | --------- |
| MRR     | Monthly Recurring Revenue | [Target] | Weekly    |
| ARPU    | Average Revenue Per User  | $[X]     | Monthly   |
| LTV     | Customer Lifetime Value   | $[X]     | Quarterly |
| LTV:CAC | Unit economics health     | > 3:1    | Quarterly |

---

## Analytics Events Plan

> Track events at key moments. Every event has a name, properties, and a
> trigger.

### Event Naming Convention

`[category]_[action]_[object]` Examples: `user_signed_up`, `project_created`,
`payment_completed`

### Core Events to Track

| Event Name                  | Trigger              | Properties                                                 |
| --------------------------- | -------------------- | ---------------------------------------------------------- | ------------------------------------ |
| `user_signed_up`            | Account created      | `{ method: 'email'                                         | 'oauth', source: 'marketing_page' }` |
| `onboarding_step_completed` | Each onboarding step | `{ step: number, step_name: string, duration_ms: number }` |
| `[feature]_used`            | Core action taken    | `{ feature, context }`                                     |
| `subscription_started`      | Paid plan activated  | `{ plan, price, trial: boolean }`                          |
| `subscription_cancelled`    | Plan cancelled       | `{ plan, reason, tenure_days }`                            |
| `error_encountered`         | Any app error        | `{ error_type, page, component }`                          |

### Analytics Tools

- **Product analytics:** [PostHog / Mixpanel / Amplitude]
- **Error tracking:** [Sentry]
- **Session replay:** [PostHog / Hotjar] — for UX debugging
- **Web analytics:** [Plausible / Google Analytics 4] — privacy-respecting

---

## AI Feature Metrics

Since this is a vibe-coded product, consider tracking:

| Metric                           | Why                              |
| -------------------------------- | -------------------------------- |
| AI feature adoption rate         | Are users using AI suggestions?  |
| AI suggestion acceptance rate    | Quality signal for AI output     |
| Time-to-complete with/without AI | Measure AI's actual time savings |
| AI error rate                    | Track AI failures and fallbacks  |
