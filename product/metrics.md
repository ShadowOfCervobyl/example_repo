# Metrics

How the project knows the product works: one North Star, the input metrics that
move it, the guardrails that must not get worse, and the events behind each
number. Phase 1 checks the map against the chosen provider; each slice adds its
events to `src/lib/analytics`, test first (`docs/analytics.md`, Add an event).
DoD item 8 (Events and budgets hold) requires the planned events to fire.
Landing page: the North Star is usually the conversion the page exists for.

## North Star

The one number that best captures the value users get: not revenue alone, and
not a vanity count such as page views. Define it exactly (who counts, which
action, which time window): "weekly active projects: projects with at least one
invoice sent in the last 7 days".

TODO(phase-0): name, definition, why it reflects user value, baseline, target
and date.

| Name     | Definition     | Baseline          | Target     | By       |
| -------- | -------------- | ----------------- | ---------- | -------- |
| `<name>` | `<definition>` | `<value or none>` | `<target>` | `<date>` |

## Input metrics

Three to five numbers the team can move within weeks, each a lever on the North
Star. Cover the stages that matter for this product: acquisition, activation,
engagement, retention, revenue, referral. If the product has AI features, add
their acceptance or fallback rate.

TODO(phase-0): the input metrics.

| Metric     | Stage     | Definition     | Target     |
| ---------- | --------- | -------------- | ---------- |
| `<metric>` | `<stage>` | `<definition>` | `<target>` |

## Guardrail metrics

What must not get worse while the North Star grows: error rate, performance
budgets (`tech/performance.md`), accessibility, support requests, unsubscribes,
refunds, churn. Each has a threshold that stops a release or an experiment.

TODO(phase-0): the guardrails and their thresholds.

| Metric     | Threshold     | Source     |
| ---------- | ------------- | ---------- |
| `<metric>` | `<threshold>` | `<source>` |

## Metric-to-event map

Every metric above comes from one or more events. Event names are
`object_action` in snake_case, with the action in the past tense:
`account_created`, `invoice_sent`, `checkout_completed`. Typing, properties and
consent are in `docs/analytics.md`.

TODO(phase-0): one row per event; every metric above appears at least once.

| Metric                               | Event             | Fires when                                                | Properties            |
| ------------------------------------ | ----------------- | --------------------------------------------------------- | --------------------- |
| `<metric>`                           | `<object_action>` | `<the moment it fires>`                                   | `<name: type, ...>`   |
| demo only; delete with the demo page | `feedback_sent`   | the user answers "Was this page useful?" on the home page | `is_helpful: boolean` |

## Review

Who reads these numbers, how often, and which decision each review feeds. Phase
5 (Launch and learn) passes its gate with this review. The analytics and
error-tracking tools are chosen in phase 1 (`tech/tech-stack.md`).

TODO(phase-0): owner, cadence, and what each review decides.
