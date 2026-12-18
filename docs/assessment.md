# ARTEX evidence before delivery

Start the review when you start the project. Agent startup shows the evidence
status for HEAD. If it says delivery is pending, tell the initiator immediately
what is missing. You can still work on setup, fixes and evidence collection.
Commits, pushes and required CI checks stay blocked until the evidence passes.

| Situation                                                          | What to do                                                                                                                 |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| New project, changed scope or exposure, or uncertain facts         | Review applicability with the initiator. Stop delivery until resolved.                                                     |
| Human-approved non-applicability, same project, scope and exposure | Continue. No calendar renewal is needed.                                                                                   |
| Applicable project                                                 | Arrange independent review externally. Require signed closure for this scope and the exact tree, issued within seven days. |
| Any open or unverified finding                                     | Fix it and obtain independent verification. Every severity counts.                                                         |

A public copy starts without approval. The template's own decision never
authorizes a new project. No job launches external testing. Keep reports,
personal information and private keys outside Git and Actions variables.

## 1. Review the project

Record deployment exposure, architecture and trust boundaries, authentication
and roles, API reachability and sensitive data in a private decision log.
Include the date, rationale, environment, reviewer and initiator's reply.
Consider exposure, privileged actions and sensitive data reasons to seek
independent assessment. Do not infer safety from a missing API alone.

The deployment owner assigns a public identifier in the form
`owner/repository@revision`. Use the actual GitHub repository and a new revision
for every exposure change. For example, an undeployed starter might use
`studio/example@undeployed-v1`. Record the same identifier in local Git config
artex.exposure and the GitHub Actions repository variable ARTEX_EXPOSURE. CI
checks the repository identity. The value carries no approval by itself.

**Changes outside Git need an explicit signal.** Before changing hosting,
ingress, access settings, privilege boundaries, data use or other scope facts,
invalidate the old decision, update the exposure revision locally and in GitHub,
and trigger CI manually. Update it even if no code changes. A deployment owner
can automate that step in their own deployment process. Clear the setting while
the scope is uncertain. CI also runs daily. A repository cannot observe a change
that the environment never reports. Do not rely on an older green check after
conditions change.

## 2. Identify the candidate

After formatting, stage all intended changes and run:

```sh
python3 -I -B scripts/ci/assessment.py scope
python3 -I -B scripts/ci/assessment.py digest
```

The first command prints the scope fingerprint. It binds the project and
exposure revision to tracked paths, modes, object types and content. Source,
infrastructure, project requirements, dependencies, scripts, policy, workflow,
skills and unclassified changes trigger reassessment. This conservative policy
can also flag code changes that ultimately leave the decision unchanged.

Ordinary non-executable files at these paths are excluded from scope:

- README.md, docs/memory/progress.md and Markdown under docs/research/
- docs/skills-lock.json, .github/gam-approval.json, .github/feature.json and
  .github/review.json

The scope check ignores release-number changes in native VERSION and the root
package versions in package.json and package-lock.json. Dependencies, scripts,
links and permission changes still count. If a project starts executing or
publishing an excluded input, change the exposure revision and review this list
before delivery.

The second command hashes the complete recursive Git tree listing. It includes
the approval records and all excluded paths. For applicable projects freeze the
final index after PM and initiator decisions, then obtain independent closure.
Recheck after a squash. Pre-commit uses the index. Pre-push checks the verified
HEAD. CI checks the proposed merge and the actual staging and main revisions. A
changed tree always needs new independent closure when applicable.

## 3. Supply the decision outside the checkout

A trusted custodian maintains a JSON array in local Git config artex.gate and
the GitHub Actions repository variable ARTEX_GATE. Use the same reviewed records
in both places. The array can also hold records for other active branches.
Record issued as a positive Unix timestamp in seconds. Future dates, duplicate
matches and conflicting outcomes block delivery.

**For non-applicability**, obtain explicit approval for the scope fingerprint.
Keep the dated reply and supporting facts privately. The public record has
exactly these fields:

- decision set to `user-approved-not-applicable`, scope, issued and actor set to
  `prompt-initiator`
- approvalRef, an opaque reference of 8 to 80 letters, digits, dots, dashes or
  underscores identifying the private decision log
- reviewed set to the ordered list
  `["exposure","architecture","authentication","apis","data"]`

**For applicable projects**, keep the private ARTEX report and retest evidence
with the independent authority. Require a second review of all fixes. The
authority supplies decision `applicable`, scope, tree, issued, reportSha256
(lowercase digest of the private report), complete, independent and
allSeverities (all true), total, fixed and verified (equal nonnegative integer
counts). The signature field contains the armored OpenSSH signature over all
other fields encoded as compact JSON with sorted keys, ASCII escapes and no
newline. Use namespace `artex-closure-v1`. Supply the independently verified
Ed25519 public key without comment through artex.key and ARTEX_KEY. The
authority must reconcile the full report, scope, counts and independent retests.
The validator verifies the statement. It cannot observe the private review
itself.

For a custodian-provided public decision file outside the repository use:

```sh
git config --local artex.gate "$(cat ../public-decisions.json)"
python3 -I -B scripts/ci/assessment.py staged
```

Use the head mode after committing and the notice mode for read-only entry
guidance. A notice cannot authorize delivery.

## Migration and trust

Version 0.3.2 requires one fresh scope review when upgrading from a tree-only
decision. The old approval cannot expand itself. During migration retain the
previous entry for any branch still on the older verifier. Remove obsolete
entries after promotion. To revoke a decision remove it locally and in GitHub,
change the exposure revision and rerun CI. Do not renew a record by changing its
date or repurpose an exemption to waive findings.

Local hooks and Git config help catch mistakes. A developer controls them.
Restrict the ability to edit Actions variables and require independent review of
workflows, trust anchors and policy through branch protections. For stronger
isolation use an organization-managed required workflow or independent check.
Keep Semgrep, Gitleaks and the ARTEX evidence job required in every profile.
Verify staging before promoting the exact revision to main.
