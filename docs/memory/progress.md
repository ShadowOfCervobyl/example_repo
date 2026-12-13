# Progress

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
