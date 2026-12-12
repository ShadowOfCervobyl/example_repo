---
name: platforms
description: Select and verify web, landing, iOS, Android or macOS profiles.
---

# Platform selection

Read docs/platforms.md. Identify devices, input methods, data boundaries, offline requirements, accessibility and distribution before selecting an adapter. Confirm or supersede ADR-001. Select only required targets. Preserve one token graph and independent UI implementations.

For mobile exercise permission refusal, deep links, cold start, rotation, background termination, retry and offline recovery. For notifications validate consent, idempotency, invalid payloads and tap navigation. Keep platform SDKs behind small interfaces. Test on a real device before release. For desktop check window restoration, menus, focus traversal, keyboard shortcuts and scaling.

Record actual target names, runner versions, build and test commands and release constraints in project-stack. Never report simulator success as device evidence.
