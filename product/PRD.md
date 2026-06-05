# Product Requirements Document (PRD)

# AI-First Edition

> **Layer B — Placeholder.** Replace at **M-P0**. Template policy: Layer A docs
> in `docs/` and `AGENTS.md`.

**Product:** [Project Name] **Version:** v0.1 **Author:** [Your Name]
**Status:** Draft | In Review | Approved **Last Updated:** [YYYY-MM-DD]

---

## 1. Problem Statement

### Problem

> [Describe the user pain, market gap, or business problem this product solves.
>
> > Be specific — vague problem statements produce vague solutions.]

**Example:** _"Freelance designers spend ~3 hours per client project managing
contracts, invoicing, and follow-ups — time that could be spent on billable
work. Existing tools are either too complex (designed for agencies) or too basic
(generic invoicing apps that don't understand design workflows)."_

### Evidence

- [User research finding 1]
- [Analytics data point]
- [Market research / competitive gap]

### Root Cause

[Why does this problem exist? What's the underlying reason it hasn't been
solved?]

---

## 2. Product Objectives

### Goal

[One sentence: what will this product achieve?]

### Success Metrics (OKRs)

| Objective   | Key Result      | Target   | Timeframe |
| ----------- | --------------- | -------- | --------- |
| [Objective] | [Measurable KR] | [Number] | [Q/Date]  |
|             |                 |          |           |

### North Star Metric

**[Single metric that best represents product health]** Example: _Weekly Active
Projects per User_

---

## 3. Target Users & Personas

See `product/user-personas.md` for full persona profiles.

**Primary:** [Persona Name] — [1-line description] **Secondary:** [Persona Name]
— [1-line description]

### Jobs to Be Done (JTBD)

- **When** [situation], **I want to** [motivation], **so I can** [expected
  outcome]
- **When** [situation], **I want to** [motivation], **so I can** [expected
  outcome]

---

## 4. Scope

### In Scope: v1.0

| Feature     | Priority          | User Story |
| ----------- | ----------------- | ---------- |
| [Feature 1] | P0 — Must have    | US-001     |
| [Feature 2] | P1 — Should have  | US-002     |
| [Feature 3] | P2 — Nice to have | US-003     |

### Out of Scope: v1.0

> Explicitly listing what's OUT of scope is as important as what's in scope.

- [Feature/scenario that is explicitly excluded]
- [Edge case we're not handling in v1]
- [Platform/market segment we're not targeting yet]

---

## 5. User Stories

See `product/user-stories.md` for the full backlog.

**Epic 1: [Epic Name]**

- US-001: As a [persona], I want [goal] so that [outcome] — [Acceptance
  Criteria]

---

## 6. User Flows

See `design/ux-flows/` for detailed flow diagrams.

**Critical Path:** [Describe the most important user journey in 3–5 steps]

---

## 7. Technical Considerations

> For AI code generation: the more specific the technical direction here, the
> better the output.

- **Platform:** Web (responsive) / iOS / Android / Desktop
- **Tech stack:** See `tech/tech-stack.md`
- **Integrations:** [List third-party services this product must integrate with]
- **Performance:** [Any specific performance requirements, e.g., "Load in < 2s
  on 4G"]
- **Security:** [Data sensitivity classification, auth requirements]
- **Scalability:** [Expected scale at launch, 6 months, 1 year]

---

## 8. Design Requirements

- **Accessibility:** WCAG 2.2 AA minimum — no exceptions
- **Dark mode:** Required
- **Responsive:** Mobile-first, breakpoints: 375px / 768px / 1024px / 1440px
- **Design system:** Follow `design/design-system-central.md`
- **Brand:** Follow `design/design-brief.md`

---

## 9. Assumptions & Constraints

### Assumptions (if wrong, plan changes)

- [ ] [Users will have X]
- [ ] [Infrastructure can support Y]
- [ ] [Regulation Z doesn't apply]

### Constraints (hard limits)

- **Timeline:** [Launch target]
- **Budget:** [If applicable]
- **Team:** [Size/specialization]
- **Tech:** [Any non-negotiable tech constraints]

---

## 10. Open Questions

| #   | Question   | Owner    | Due    |
| --- | ---------- | -------- | ------ |
| 1   | [Question] | [Person] | [Date] |
| 2   | [Question] | [Person] | [Date] |

---

## 11. AI Prompting Notes

> This section helps AI agents understand the product when generating code.
> Update this section when the product evolves.

**What this product is:** [One paragraph for AI context]

**Core entities:** [User, Project, Invoice, etc. — the main data models]

**Key workflows:** [The 2–3 most important actions a user takes]

**Tone of product:** [The emotional register — serious/playful, minimal/rich,
etc.]

**What to avoid:** [Anti-patterns in UX, patterns that conflict with brand,
etc.]

---

## Revision History

| Version | Date         | Author   | Changes       |
| ------- | ------------ | -------- | ------------- |
| 0.1     | [YYYY-MM-DD] | [Author] | Initial draft |
