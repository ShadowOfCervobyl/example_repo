# Assumptions

<!--
  Purpose: Make implicit bets explicit so they can be tracked, validated, and revisited.
  Create: During discovery/planning, before significant build work starts.
  Update: When assumptions are validated, invalidated, or new ones emerge.
  Owner: PM + Tech Lead
-->

> **Every project is built on bets. This doc makes those bets visible.** An
> unexamined assumption is a hidden risk. A logged assumption is a managed risk.

---

## How to Use This Document

1. Log every significant assumption you're making
2. Assign a **risk level** (how bad it is if wrong) and **confidence** (how sure
   you are it's true)
3. Define a **validation method** — how will you know if this is true or false?
4. Update the **status** as you learn more

**Risk Levels:** 🔴 High (invalidation breaks the product) | 🟠 Medium | 🟢 Low
**Confidence:** ⬆️ High | ➡️ Medium | ⬇️ Low

---

## Product Assumptions

_Beliefs about users, their behavior, and their needs._

| ID     | Assumption                                           | Risk      | Confidence | Validation Method                   | Status         |
| ------ | ---------------------------------------------------- | --------- | ---------- | ----------------------------------- | -------------- |
| PA-001 | [e.g. Users will return to the app at least 3x/week] | 🔴 High   | ⬇️ Low     | Track D7/D30 retention after launch | 🔵 Unvalidated |
| PA-002 | [e.g. Users prefer simplicity over feature richness] | 🟠 Medium | ➡️ Medium  | User interviews pre-launch          | 🔵 Unvalidated |
| PA-003 | [PLACEHOLDER]                                        |           |            |                                     |                |

### Notes

<!-- Any context or nuance behind these assumptions -->

---

## Technical Assumptions

_Beliefs about technology, performance, and technical feasibility._

| ID     | Assumption                                                        | Risk      | Confidence | Validation Method                 | Status         |
| ------ | ----------------------------------------------------------------- | --------- | ---------- | --------------------------------- | -------------- |
| TA-001 | [e.g. [Framework] can handle our rendering requirements at scale] | 🟠 Medium | ➡️ Medium  | Load test at 10k concurrent users | 🔵 Unvalidated |
| TA-002 | [e.g. [Database] is sufficient for our data volume at MVP]        | 🟢 Low    | ⬆️ High    | Monitor query times in production | 🔵 Unvalidated |
| TA-003 | [PLACEHOLDER]                                                     |           |            |                                   |                |

### Notes

---

## Business Assumptions

_Beliefs about the market, competition, pricing, and growth._

| ID     | Assumption                                | Risk      | Confidence | Validation Method             | Status         |
| ------ | ----------------------------------------- | --------- | ---------- | ----------------------------- | -------------- |
| BA-001 | [e.g. Users will pay $X/month for this]   | 🔴 High   | ⬇️ Low     | Pricing page experiments      | 🔵 Unvalidated |
| BA-002 | [e.g. We can acquire users via [channel]] | 🟠 Medium | ➡️ Medium  | Paid ad test with $500 budget | 🔵 Unvalidated |
| BA-003 | [PLACEHOLDER]                             |           |            |                               |                |

### Notes

---

## Assumption Log

_Update this when assumptions change status._

| Date       | ID     | Status Change                   | What We Learned                      |
| ---------- | ------ | ------------------------------- | ------------------------------------ |
| YYYY-MM-DD | PA-001 | 🔵 Unvalidated → ✅ Validated   | [What data/feedback confirmed this]  |
| YYYY-MM-DD | TA-002 | 🔵 Unvalidated → ❌ Invalidated | [What we learned and how we pivoted] |

**Status key:** 🔵 Unvalidated | ✅ Validated | ❌ Invalidated | ⏸️ Deferred

---

## Related Documents

- Vision: [`vision.md`](vision.md)
- Open Questions: [`open-questions.md`](open-questions.md)
- PRD: [`../../product/PRD.md`](../../product/PRD.md)

---

_Last updated: YYYY-MM-DD | Owner: [PM NAME] + [TECH LEAD NAME]_
