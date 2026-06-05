# User Stories — Feature Backlog

> **Layer B — Placeholder.** ≥1 P0 story with error-state AC at **M-P0**.

**Format:** As a [persona], I want [goal] so that [outcome] **Acceptance
Criteria (AC):** Specific, testable conditions that define "done" **Story
Points:** Fibonacci scale (1, 2, 3, 5, 8, 13)

See `product/user-personas.md` for persona definitions. See `product/PRD.md` for
scope and priority.

---

## Epic 1: [Epic Name — Core Workflow]

> **Goal:** [What this epic achieves for users] **Linked PRD section:** [Link]

### US-001: [Story Title]

**As a** [Persona 1], **I want to** [action], **so that** [business/personal
outcome].

**Priority:** P0 — Must Have **Points:** 3 **Status:** 📋 Backlog | 🔨 In
Progress | 👀 In Review | ✅ Done

**Acceptance Criteria:**

- [ ] Given [context], when [action], then [observable result]
- [ ] Given [context], when [action], then [observable result]
- [ ] Error state: Given [error context], when [action], then [graceful failure
      behavior]

**Design:** `design/ux-flows/core-flow.md` **Edge Cases:**

- [Edge case 1]
- [Edge case 2]

---

### US-002: [Story Title]

**As a** [Persona], **I want to** [action], **so that** [outcome].

**Priority:** P0 **Points:** 2 **Status:** 📋 Backlog

**Acceptance Criteria:**

- [ ] Given [context], when [action], then [result]
- [ ] Given [context], when [action], then [result]

---

### US-003: [Story Title]

**As a** [Persona], **I want to** [action], **so that** [outcome].

**Priority:** P1 — Should Have **Points:** 5 **Status:** 📋 Backlog

**Acceptance Criteria:**

- [ ] [AC 1]
- [ ] [AC 2]

---

## Epic 2: [Epic Name — Onboarding]

> **Goal:** Users successfully complete setup and reach first value in < 5
> minutes.

### US-004: [Onboarding Story]

**As a** [new user persona], **I want to** [get set up quickly], **so that** [I
can start using the product immediately].

**Priority:** P0 **Points:** 8 **Status:** 📋 Backlog

**Acceptance Criteria:**

- [ ] User can complete onboarding in < 5 steps
- [ ] Each step has clear progress indication
- [ ] User can skip optional steps and return later
- [ ] Completion triggers a success state and redirects to core workflow

---

## Epic 3: [Epic Name — Settings / Account]

### US-010: [Settings Story]

**As a** [Persona], **I want to** [manage my account settings], **so that** [I
can customize my experience].

**Priority:** P2 — Nice to Have **Points:** 3 **Status:** 📋 Backlog

**Acceptance Criteria:**

- [ ] [AC]

---

## Bug Reports (Tracked Here for Reference)

| ID      | Title             | Severity                    | Status |
| ------- | ----------------- | --------------------------- | ------ |
| BUG-001 | [Bug description] | Critical / High / Med / Low | Open   |

---

## Story Template

Copy this for new stories:

```markdown
### US-XXX: [Story Title]

**As a** [Persona], **I want to** [action], **so that** [outcome].

**Priority:** P0 / P1 / P2 **Points:** [1/2/3/5/8/13] **Status:** 📋 Backlog

**Acceptance Criteria:**

- [ ] Given [context], when [action], then [result]
- [ ] Error state: Given [error], when [action], then [graceful handling]

**Notes:** [Any additional context for devs or designers]
```
