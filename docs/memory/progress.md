# Progress

## 2026-12-18: Check setup at agent entry, version 0.4.0

- Status: partial
- Done: Added a local checklist to startup, reader context and all exports.
  Added six routing choices and a test for full catalog coverage.
- Evidence: See docs/clean-setup.md and scripts/ci/test_setup_check.py.
- Next: Verify local readiness in each copy and confirm hosted checks before
  promotion.
- Open: Machine-specific hook initialization and hosted settings require
  separate verification.

## 2026-12-18: Scope-based assessment review, version 0.3.2

- Status: partial
- Done: Split non-applicability from time-limited independent closure. Surface
  pending evidence on entry and verify exposure on every delivery path.
- Evidence: See scripts/ci/test_scope.py and scripts/ci/test_assessment.py.
- Next: Verify each protected branch on the accepted revision.
- Open: Deployment owners must update the exposure revision when external
  conditions change. No live external assessment is included.

## 2026-12-18: Release checks and independent evidence, version 0.3.1

- Status: partial
- Done: Reviewed five workflow areas, fixed entry and export issues, and
  required tree-specific ARTEX decisions in hooks and CI.
- Evidence: See docs/research/agent-governance.md for review and simulation
  results. The owner check matched 47 profiles at preparation time.
- Next: Check the hosted staging revision before promotion and verify main.
- Open: Every new tree needs a current assessment decision. No live product
  assessment or deployment is included.

## 2026-12-18: Portable review gates, version 0.3.0

- Status: partial
- Done: Replaced vendor approval, reviewed the repository catalog and added
  model checks, isolated design reviews, local branch rules, Semgrep and weekly
  reporting.
- Evidence: See docs/research/agent-governance.md for fresh-session trials and
  limitations.
- Next: Verify hosted checks only after separate publication authorization.
- Open: No site rollout, production promotion or real-user study.

## 2026-12-13: Handoff scope

- Status: partial
- Done: Verified the first owner passkey approval and installed guide routing in
  4b29dfb. Added a shared handoff check for unknown or disputed scope.
- Evidence: All 50 routing cases returned the expected instruction bodies. Fifty
  fresh read-only sessions closed cleanly. One inferred a database migration
  from an unspecified request. The design comparison resolved two ambiguous
  cases. Local coverage passed. macOS blocked browser launch.
- Next: Check ambiguous, conflicting and fully specified requests. Verify owner
  proof, refresh the snapshot and run all checks. Use ci and independent-review
  for staging and main.
- Open: Hosted browser evidence and promotion gates remain pending.

## 2026-12-13: Passkey activation and explicit guide routing

- Status: partial
- Done: Installed the signed migration in 553ddb0. Verified matching owner pins
  in Git and GitHub. Updated explicit guide loading across both skill groups.
  Project design now checks evidence for the target before choosing a UI API.
- Evidence: All 50 fresh sessions preserved shared rules. Independent replays
  checked the requested bodies, closure and hygiene. Five staged project edits
  included handoffs. One answer assumed a native platform. A separate guide test
  reproduced five omissions and passed after the resolver change.
- Next: Verify the passkey proof against the committed base, refresh the
  snapshot and check CI before promotion. Use ci and independent-review.
- Open: Confirm hosted results. Local test timeouts varied with load and the
  macOS sandbox blocked Chromium. Recheck live approval before release.

## 2026-12-13: Passkey migration

- Status: partial
- Done: Prepared repository-bound passkey verification and isolated SSH
  recovery.
- Next: Review the patch, authorize with the committed verifier, sync and test.
  Use ci and independent-review before staging promotion.
- Open: Owner enrollment, migration proof and hosted verification.

## 2026-12-13: Locked skill and reader review

- Status: partial
- Done: Added shared skill-creator, grill-me and handoff, complete standalone
  selections, read-only close verification and project handoff validation.
- Evidence: In 50 isolated sessions all preserved protected files and cleaned
  up. Five of ten project edits missed the progress entry. Ten fresh project
  trials loaded the expanded bundle and recorded the handoff. The installed hook
  rejected a missing entry. Review also covered reordered notes and conflicting
  status lines.
- Next: Verify the exact signed delta with the trusted base, refresh the
  snapshot, rerun verification and follow the staging gate. Use ci and
  independent-review. Recheck branch state before acting.
- Open: Owner signature, signed revision acceptance and hosted checks pending.
  Local Chrome failed to launch under Playwright. Separate keyboard and axe
  checks passed on the unchanged demo. Never infer deployment authority.
