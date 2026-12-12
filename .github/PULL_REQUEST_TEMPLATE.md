## Summary

What changed and why. Link the plan in `docs/plans/`, the issue or the user
story.

## How it was verified

The commands you ran and their results. For UI changes, add screenshots or a
short recording.

## Definition of done

Tick each item, or say why it does not apply. What each item needs:
`docs/definition-of-done.md`.

- [ ] **Built to plan.** Every acceptance criterion is met.
- [ ] **Conventions followed.** Structure, rules and naming.
- [ ] **Tests first.** Red for the right reason, then green; regression tests.
- [ ] **Verify passes.** `npm run verify`; `npm run verify:full` for user-facing
      or cross-module changes.
- [ ] **Clean and lean.** Nothing disabled or lowered; ponytail followed; deslop
      run.
- [ ] **Works on the real path.** Seen working in the running app.
- [ ] **Docs updated.** `npm run check:docs` passes; decisions recorded.
- [ ] **Events and budgets hold.** Events fire; a11y and performance hold.
- [ ] **Secure.** No secrets; inputs validated; no high/critical advisory.
- [ ] **Independently reviewed.** Fresh reviewer; findings fixed or recorded.
- [ ] **Memory updated.** Progress, gotchas and follow-ups recorded.
- [ ] **Signed off.** By the user or whoever asked.
- [ ] **Committed; pushed only when told.** Conventional message, hooks on.
- [ ] **Evidence for every claim.** Partial work marked as partial.

## Notes for the reviewer

What to look at first, known risks, follow-ups.
