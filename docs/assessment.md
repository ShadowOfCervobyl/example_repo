# ARTEX evidence before delivery

Start by describing the project to the prompt initiator. Record the deployed
surfaces, architecture and trust boundaries, sign-in and roles, externally
reachable APIs, and sensitive data in a private decision log. Include the scope,
reviewer, date, rationale and relevant environment. Revisit these facts after
changes. Treat exposure, privileged actions or sensitive data as reasons for
independent assessment. Ask when uncertain and stop until resolved. Absence of a
known API alone cannot establish non-applicability.

The undeployed sample page and native starters illustrate a project without a
live service, authenticated account, API or sensitive-data workflow. This
example is never proof of a scope decision. Clones have no local decision.
Exports must start their own assessment.

## Freeze the content

After formatting, tests, PM and user approval, stage every intended file. Run
`python3 -I -B scripts/ci/assessment.py digest`. This is the SHA-256 of the full
recursive Git tree listing, including names, modes and object IDs, for the exact
index. It includes approval records. An edit changes the digest. A squash can
preserve it. Check the actual merge tree again in CI.

## Record the outcome

A designated custodian independent of the change author supplies a JSON array of
current decisions outside the checkout. Use exactly one entry per tree. Use Unix
time in seconds for issued. Entries expire after seven days, including scheduled
checks. Renew by reassessing the decision. Retain the current staging and main
entries while a separate candidate is under review.

- If out of scope, explain why and obtain explicit human approval for that exact
  content. Keep the dated reply and supporting facts privately. Only then may
  the custodian supply a record with decision `user-approved-not-applicable`,
  tree, issued, actor `prompt-initiator`, approvalRef (8 to 80 letters, digits,
  dots, dashes or underscores identifying the private decision log) and reviewed
  set to the ordered list ["exposure", "architecture", "authentication", "apis",
  "data"]. A human scope decision cannot waive existing findings.
- Otherwise require an independent ARTEX report for that content. Keep the full
  report, findings and retest details private. Require a second review of all
  fixes. Informational and low severity findings count too. Even one unresolved
  or unverified item stops delivery. No report is imported or run.
- For applicable work the independent authority supplies a closure statement
  containing decision `applicable`, tree, issued, reportSha256 (lowercase digest
  of the private report), complete, independent and allSeverities (all true),
  total, fixed and verified (equal nonnegative integer counts). Its signature
  field contains the armored OpenSSH signature over the other fields encoded as
  compact JSON with sorted keys, ASCII escapes and no newline. Use namespace
  `artex-closure-v1` and an independently trusted Ed25519 public key. The
  authority must reconcile the full private report, scope, counts and
  independent retests before issuing this statement. The validator checks the
  attestation and cannot independently observe those facts.

Supply the array through local Git config artex.gate and the Actions repository
variable ARTEX_GATE. For an applicable project use artex.key and ARTEX_KEY for
the verified public key without comment. Never put a private key, report or
personal information into Actions variables. They are readable by workflows. For
a custodian-provided public decision file outside the repository use:

```sh
git config --local artex.gate "$(cat ../public-decisions.json)"
python3 -I -B scripts/ci/assessment.py staged
```

A missing, invalid, stale or conflicting decision blocks delivery. Fix the
evidence with its issuer. After committing use the head mode to recheck. The
pre-push hook requires the current commit. GitHub CI checks the candidate merge
tree and staging and main on push. ARTEX evidence is required by the aggregate
delivery and staging checks in every profile, alongside Semgrep and Gitleaks.
Each new tree must have its own decision.

## Trust boundaries

Local hooks and Git config are controlled by the developer. They catch mistakes.
They cannot prove who gave consent. Restrict changes to Actions variables and
require independent review of workflows and policy through branch rules. Use an
organization-controlled required workflow or independent check provider where
stronger isolation is needed. A project administrator able to replace the
workflow or trust anchors can change enforcement. A post-push failure alone
cannot undo a publication. Keep branch protections active and verify the staging
revision before promotion.
