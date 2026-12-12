---
name: project-architecture
description: Apply the current module map and boundary decisions.
---

# Project architecture

Read tech/architecture.md and the accepted ADRs first. The web starter exposes FeedbackPrompt through the feedback entry point. Pages supply content and compose components. Keep state in the feature, consent in the analytics boundary and dependencies flowing from feature to shared code. Test a boundary with both an allowed entry import and a forbidden deep import.

Native Starter composes StatusPanel and owns the Feedback state locally. The platform build reads only shared design values. On a boundary change update this map, tech/architecture.md, consumers, contracts and dependency tests. Describe the data owner, trusted authorization point, failure modes and rollback. Replace starter examples as features disappear.
