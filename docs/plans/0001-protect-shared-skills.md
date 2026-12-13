# Plan for shared skill approval

- Status: requested by the initiator on 2026-12-13, verification pending
- For: GAM approval and 50 independent agent trials

## Context

A skill snapshot refresh previously accepted both project and shared edits.

## Decisions

Keep contextual selection. Protect shared policy with an owner-signed change.
Keep local project skills independently discoverable.

## Files

The guard, tests, resolver, hooks and CI implement the policy in
`docs/gam-approval.md`. Update agent entry and the project skill lifecycle.

## Tasks

1. Test unauthorized changes, signature scope and ordinary project work.
2. Connect the guard to startup, maintenance, commit and CI. Verify native
   exports.
3. Commit locally and evaluate 50 isolated sessions with distinct goals.

## Acceptance criteria

Block unsigned shared changes. Allow project maintenance. Record mandatory
startup, contextual selection, applied evidence, cleanup and completion per
session. Investigate gaps and disclose any unverified paths.

## Security

Use disposable signing identities only in fixtures. Never store private keys.
Deny protected changes when owner trust is missing.

## Assumptions

Local sessions use the repository entry point. Record skipped gates as gaps.

## Verification

Run the policy tests, repository verification and isolated sessions. Compare
file state and command outcomes independently of agent answers.

## Progress log

- 2026-12-13 | Guard tests failed before implementation and passed afterward.

## Decision log

- 2026-12-13 | Bind approvals to base commit and exact protected changes.
