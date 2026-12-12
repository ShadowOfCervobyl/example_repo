# Incident response

What to do when production breaks or data may be exposed. Phase 1 fills in the
tools and contacts below when it chooses them (`infra/README.md`, Monitoring).
An agent diagnoses and prepares the fix; a rollback, a deploy or a message to
users waits for the user's yes (`AGENTS.md`).

## 1. Triage

1. Check the error tracking tool for a spike and the release it started with
   (`infra/README.md`, Monitoring).
2. Check the host's deploy status.
3. Classify the incident by severity (`docs/glossary.md`):
   - SEV1: user data exposed, or auth bypassed.
   - SEV2: a critical journey is down for everyone.
   - SEV3: degraded, or down for some users.
   - SEV4: minor.

## 2. Contain

- A secret leaked: rotate it at the provider first, then update the host's
  secret store and the GitHub environment secrets. If it signs sessions, end
  every session. Tell the user; rewriting pushed history is their call
  (`tech/security.md`, Secrets in code and history).
- A bad deploy: roll back by running the production deploy with the previous tag
  (`infra/README.md`, Releasing to production).
- Data at risk: stop writes while its integrity is uncertain, and tell the
  owner.

## 3. Communicate

- Inside the team: `<channel or on-call contact>`.
- To users: `<status page or support template>`, only with a message the user
  approved.

## 4. Resolve and record

1. Write a regression test that fails, then fix forward (`docs/testing.md`,
   Bugs), or revert.
2. The fix goes through `staging` like any change (`docs/git-and-ci.md`). Before
   its pull request, run `npm run verify`, and `npm run verify:full` for a
   user-facing or cross-module change.
3. Record what happened, who was affected, the fix and how to prevent it: a
   gotcha in `docs/memory/gotchas.md`, and an ADR if a decision changed.

Before the first release:
[the pre-launch checklist](../checklists/pre-launch.md).
