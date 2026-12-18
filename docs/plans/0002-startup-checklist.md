# Verify local setup at agent entry

- Status: scope approved by the initiator on 2026-12-18
- For: include the clean setup checklist and check copies automatically

Version 0.4.0 adds the requested automatic checklist to the shared entry point.
A person using a fresh copy should see the missing tools and hooks and how to
fix them before implementation. A repeat check should recognize repairs without
editing the repository, installing packages, running hooks or copying approvals.

1. Reproduce the missing report. Check successful routing, rejected models,
   machine-readable evidence and read-only sessions.
2. Check local prerequisites, effective hook paths and installed files. Test new
   Git histories, web and native exports, incomplete installs and recovery.
3. Ship the checklist in every profile and link it from the entry instructions.
   Keep the existing scans, ARTEX decisions and branch protections separate.
4. Test isolated exports and the full checkout. Require independent PM review,
   initiator acceptance and shared patch approval before one squash PR. Promote
   green staging to main. Roll back by reviewed revert.

## Routing review

Cover the approved setup, growth, storage, planning, decision interview and
frontend needs. Compare the mandatory and routed union against the manifest. Use
50 isolated simulated tasks to check the selected skills, next steps, tool
choices and branch authority. Test actual gates with fixtures separately.
Correct gaps and repeat before approval. Keep the inputs fictional and restrict
the simulations to read-only decisions.
