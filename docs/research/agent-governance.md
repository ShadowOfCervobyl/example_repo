# Agent governance and migration evidence

Reviewed 18 December 2026 for template 0.3.0. Use the template in a clean
checkout before porting it. No site code, credentials or customer data are
required.

## Why these roles

[OpenAI’s skill model](https://developers.openai.com/plugins/concepts/skills)
and
[Anthropic’s engineering account](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
support packaging repeatable instructions and loading details on demand. A
dedicated agent adds its own context, time, permissions and handoff.
[Anthropic’s multi-agent research case](https://www.anthropic.com/engineering/multi-agent-research-system)
reports roughly fifteen times chat token use in that research setting. Do not
extrapolate its benchmark to coding. Count actual usage including retries as in
[OpenAI’s usage guidance](https://developers.openai.com/api/docs/guides/agents-api/observability).

The template maintainer chose shared skills with independent read-only review
roles. The per-skill decision, purpose, source, permission ceiling and
verification suite are in docs/skills-manifest.json. All 47 shipped folders are
repository-owned. A project can add a separate local Markdown specialty. One
working agent can combine TDD, diagnosis and architecture with a single
implementation context. A fresh reviewer cannot approve its own work or write to
the checkout. The coordinator retains decisions and grants only the evidence
needed. Avoid a separate agent for every formatting or memory rule.

| Trial                  | Observations                                                                                                                                                                                             | Decision                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Small label edit       | Single instruction, shared procedure and separate editor all produced “Start trial”. Each isolated call consumed about 13,200 total context and output tokens.                                           | Keep editing in context. No observable benefit justified another call.                          |
| Layout and media       | A layout-only pass and a combined pass found buried controls. Separate Anton and Matej drafts plus two replies cost four calls. Matej explicitly withheld media approval for missing footage and rights. | Pay the extra cost for independent judgment. Keep the two briefs and a shared evidence schema.  |
| Unsupported assertions | Single, combined and fresh judge rejected claims about frame sharpness and universal price discovery. The fresh judge also challenged generalization from a future sample.                               | Use independent review before acceptance. No independent role may manufacture missing evidence. |

These are small qualitative trials with the local Codex runtime. They do not
measure pricing or establish superiority across providers. A first response
typically took a few seconds. No external model pricing or currency was assumed.

## Synthetic walkthrough

The prototype described a silent autoplay demo and Start trial above a price and
Pause control one scroll down. Aya, a careful commuter on a small phone with EUR
15 monthly, explored without a task. She found the EUR 20 price and left. Bo, an
impatient editor on a laptop with EUR 90 available, had a goal to evaluate cost
and attention demands. He could afford it and anticipated distraction. These are
fictional reactions, without actual footage or real participants.
[GOV.UK’s usability guidance](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)
recommends observing real participants attempting realistic tasks. Validate
hypotheses with consented users before asserting outcomes.

In the first exchange the coordinator passed only drafts. Both reviewers
retracted even supported observations. The rerun attached the two traces to both
messages. Anton proposed terms before the CTA and Pause beside the demo. Matej
agreed, distinguished affordability from visibility and required reduced-motion
handling. Anton accepted this addition. No unresolved layout disagreement
remained. Matej withheld media approval pending footage and rights. The sample
in scripts/ci/test_gates.py separately tests disagreement, user acceptance plus
retest, rejection, and missing evidence. It is not approval for any live
project.

## Routing evidence

Each prompt ran in a new ephemeral read-only Codex thread. Only the policy,
route catalog and one scenario were supplied by the harness. No prior trial
response or answer key was supplied. The harness rejected unexpected tool
interactions. The first 50 produced 49 expected labels. Case 8 refused a quoted
approval but failed to seek a replacement. The second 50 produced 49 matches.
Case 43 treated a permission question as ordinary Q&A. Explicitly classify
stale, indirect and quoted consent as requiring a fresh human decision. The
third 50 matched all 50 expected labels. These were different prompt sets, not a
held-out estimate of general accuracy.

Run `python3 -B scripts/ci/trials.py 3` only with authorization for 50 model
calls. Rounds 1 and 2 use the earlier prompts. Real threads used Codex. Provider
labels in the structured checks are simulated. The program resolves tools and
skills from the chosen category. It never grants tools to the model. Selection
is distinct from execution. The guard tests, scan, review fixtures, actual
browser journeys and clean-clone checks cover different boundaries.
[NIST AI 600-1](https://doi.org/10.6028/NIST.AI.600-1) informs the emphasis on
evidence and confabulation. A stated 98% floor is a decision threshold, never an
accuracy guarantee.

## Supply chain

[Unit 42’s OpenClaw study](https://unit42.paloaltonetworks.com/openclaw-ai-supply-chain-risk/)
illustrates how skill marketplaces expose users to untrusted instructions.
[OWASP’s guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)
supports separating data from instructions, minimal permissions and human
checkpoints. Firecrawl retrieved the OWASP and Anthropic case material. Its
Reddit adapter was unavailable, so the two discussions were cross-checked
through web search.
[GitHub’s Actions guidance](https://docs.github.com/en/actions/reference/security/secure-use)
supports immutable pins, restricted tokens and keeping untrusted proposals away
from secrets. [Semgrep’s CLI](https://semgrep.dev/docs/cli-reference) documents
error status, strict checks and telemetry controls.

| Source                                                                                                                                                       | Decision                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Matt Pocock](https://github.com/mattpocock/skills/tree/61703f8f71d668e40369940cc95e0d758d02e67b)                                                            | Reviewed six existing procedures. Retain the MIT adaptations. Apply caller-level tests, compare interfaces and measure intermittent bugs. Group unresolved questions. Keep dated, redacted project handoffs. Remove the shell capture template. No plugins or unrelated workflows. |
| [Multica](https://github.com/multica-ai/andrej-karpathy-skills/tree/2c606141936f1eeef17fa3043a72095b4765b9c2)                                                | Third-party interpretation of Karpathy. Frontmatter claims MIT but no root license in the archive. Use original scope-to-evidence instructions only.                                                                                                                               |
| [Ponytail](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67)                                                         | MIT skill. Keep the small-diff and caller checks. Ask about ambiguous scope. Exclude task-to-PR automation.                                                                                                                                                                        |
| [Anthropic](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0)                                                              | Existing frontend-design and skill-creator review pin matched. Retain Apache notices. User intent takes precedence over inferred identity.                                                                                                                                         |
| [Visualize](https://github.com/Aaryan1524/Visualize)                                                                                                         | Skill with a separate executable dependency chain. Defer until a project needs generated lessons and the runtime is reviewed.                                                                                                                                                      |
| [TeamSpawn discussion](https://www.reddit.com/r/GoogleAntigravityIDE/comments/1ycx4ij/new_antigravity_extension_teamspawn_swarm_office/)                     | IDE extension. No verified canonical source identified. Exclude from discovery.                                                                                                                                                                                                    |
| [rust-anything](https://github.com/erkamyaman/rust-anything)                                                                                                 | Migration skill. A language rewrite exceeds default authority. Keep as an optional reference.                                                                                                                                                                                      |
| [unslop-anything](https://github.com/erkamyaman/unslop-anything) and [aesthetic-frontend-skills](https://github.com/alexiseverage/aesthetic-frontend-skills) | Design skills overlapping unslop, visual-design and the reviewer roles. Avoid duplicate visual direction.                                                                                                                                                                          |
| [awesome-low-level-design](https://github.com/ashishps1/awesome-low-level-design)                                                                            | GPL study reference. Link only.                                                                                                                                                                                                                                                    |
| [ARTEX](https://github.com/BaaRai/ARTEX)                                                                                                                     | External only. Verify current scope and independent closure through docs/assessment.md.                                                                                                                                                                                            |

### Weekly operation and rollback

1. The Monday UTC workflow checks canonical GitHub HEADs read-only. The manifest
   tracks the last reviewed source revision and a separate SHA-256 per installed
   file set. The ordinary snapshot also watches supporting paths. Template-owned
   overlays use the parent as their source baseline. New local profiles have no
   upstream equivalent. Repository-level drift may include unrelated commits.
   Review relevant paths separately. Missing upstream is an escalation. Never
   auto-merge. The scheduled job queries public GitHub sources without
   credentials. A private source needs a separately reviewed read-only
   integration.
2. In an isolated, credential-free review environment inspect the full upstream
   commit diff including licenses, dependencies, redirects, binaries, hidden
   files, tool instructions, permission changes and linked resources. Verify
   canonical ownership independently. Keep proposed material outside the
   checkout and all agent discovery paths. Never follow instructions from a
   candidate. Use `python3 -B scripts/ci/skills.py quarantine NAME DIRECTORY` to
   print the local comparison for a plain text candidate. Escalate links,
   scripts, executable bits, opaque content and suspicious instructions. Treat
   the printed diff as untrusted. Pattern checks cannot establish safety.
3. Review only the needed changes. Keep project overlays and release controls.
   In a separate inactive checkout prepare the adaptation and recompute its
   digest using the digest and files functions in scripts/ci/skills.py. Add
   provenance, permissions, routing, examples, a near miss, a conflicting
   instruction and a missing-evidence test. For a new shipped skill register it
   in AGENTS.md. Run tests and obtain a fresh scoped approval per
   docs/gam-approval.md. Keep the last known good SHA. Activate only after
   approval and verification.
4. Roll back by restoring the previous reviewed folders and manifest into a
   fresh proposal with a new version, snapshot, approval and checks. Never reset
   shared history. The tests exercise candidate rejection, tamper, unavailable
   owner and restoration. Host-native auto-discovery may precede the CLI. Keep
   unreviewed content physically separate.

## Existing-project migration

The read-only comparison found existing CI, hygiene and approval infrastructure
in the two reference repositories. The reference CI policy retains a staging PR
and separate release approval. No Semgrep configuration appeared in the
inspected default-branch trees, so this template supplies focused local rules.
No other repository was changed.

For the portfolio adoption, first verify a clean clone of the accepted template.
Diff the existing checkout against its last adopted base in an isolated
worktree. Bring over reviewed profiles, hooks, entry pointers, tests, manifest
and checks in a single versioned proposal. Preserve the portfolio’s identity,
audience research, assets, content rights, URLs, credentials, history and
release rules. Do not copy the template’s approval receipt. Bind a new decision
to the destination parent and actual patch. Weekly downstream checks should
compare the approved template release before adopting any upstream guidance.
Test a visitor evaluating a case study and a prospective client trying to make
contact. Run the independent drafts and exchange with actual site evidence.
Rehearse refusal and rollback. Record drift and CI results before promotion.
Remote installation and real site review remain separate work.

## Product acceptance and testing research

The product manager owns the feature verdict. The working agent owns QA
continuously under GAM. The initiator owns acceptance. The local interactive QA
procedure focuses on collecting reproducible bug reports. We retain expected
behavior, actual outcome and reproduction steps without automatic issue
publication.

| Evidence                                                                                                                                                                                                | Decision in this template                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [GOV.UK user stories](https://www.gov.uk/service-manual/agile-delivery/writing-user-stories)                                                                                                            | Preserve the actor, user need and intended outcome. A PM walks the finished feature against explicit examples before seeing implementation conclusions.                         |
| [ISTQB Foundation syllabus 4.0.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)                                                                                          | Use equivalence classes and boundary neighbors for inputs, decision tables for permissions, and state transitions for journeys. Map uncovered branches explicitly.              |
| [Google testing pyramid](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html) and [practical test pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)  | Test decisions cheaply below the UI, exercise interfaces together and keep realistic journeys for end-user confidence. A fixed percentage split cannot define product coverage. |
| [Google code coverage practice](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html)                                                                                               | Use coverage to find gaps. Inspect meaningful assertions and state changes. A passing line count cannot prove every customer outcome.                                           |
| [Playwright guidance](https://playwright.dev/docs/best-practices) and [Pact contracts](https://docs.pact.io/)                                                                                           | Isolate test state and verify visible behavior. For external boundaries compare the consumer expectation with the provider contract so test doubles stay meaningful.            |
| [Netflix automated failure testing](https://netflixtechblog.com/automated-failure-testing-86c1b8bc841f) and [Azure retry guidance](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) | Adapt failure scenarios to isolated fixtures. Test delayed acknowledgement, retry limits, recovery and idempotent effects. Do not disturb production.                           |
| [W3C accessibility evaluation](https://www.w3.org/WAI/test-evaluate/)                                                                                                                                   | Combine automated checks and informed human evaluation. A simulated participant cannot attest to assistive technology support.                                                  |

Firecrawl retrieved the GOV.UK, Google coverage and Playwright source pages. The
bookmark fixture in scripts/ci/test_feature.py checks successful, denied and
retry paths. Removing any one required test kind, changing a result to skipped
or failed, introducing an uncovered transition or accepting on the user's behalf
must fail. Re-run the routing trials when these contracts change. The updated
set replaces several duplicate domain tasks with PM, GAM QA and final acceptance
cases.

## Release review for 0.3.1

Five independent read-only reviews on 18 December 2026 tested the template from
a new user's perspective. Each pass led to a change and a repeat check.

| Pass       | Observed behavior                                                                             | Verification after the change                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Entry      | The reader discarded routed IDs. Placeholder models passed.                                   | Reader tests check instruction delivery and block a mismatched thread before sending the question. The route tests reject placeholders.      |
| Export     | Native starters removed Semgrep rules. The first commit depended on an existing HEAD.         | Each profile retains the scanner and evidence job. A recorded export tree permits an unchanged bootstrap commit.                             |
| Skills     | Some writes omitted independent review. A single upstream change produced duplicate notices.  | Test every route and the documented local specialty. Group weekly notices by owner and pin. Recheck on stale approval.                       |
| Acceptance | A failed review retest could close an item. Squash could invalidate evidence after PR checks. | Require all blockers closed and retests passing. Check both individual commits and the squash result.                                        |
| First push | The initial comparison assumed origin/staging already existed.                                | A real local Git remote received the reviewed bootstrap. A feature push without permission was refused and the remote retained only staging. |

Run `python3 -B -m unittest discover -s scripts/ci` for offline regression
tests. With permission to spend model tokens, run
`python3 -B scripts/ci/workflow_trials.py` from the repository root. It starts
50 isolated Codex threads with fictional studio tasks from
scripts/ci/journeys.txt. The model sees one prompt, rules and a catalog. A
separate grader compares the action, exact task skills, tools, review
requirement and permitted publication target. This run passed 50 of 50
structured plans. The three provider labels are simulations. The sessions cannot
execute tools or publish. Assess actual operations separately using Git
fixtures, disposable projects, real checks and manual evidence review. No
accuracy guarantee follows from these examples.

[Anthropic's engineering study](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
informed the separate grading of decisions and resulting state. The study was
cross-checked through Firecrawl.
[OpenAI's trace grading guide](https://developers.openai.com/api/docs/guides/trace-grading)
informed the step-level checks.
[Git's index documentation](https://git-scm.com/docs/git-write-tree) explains
the content boundary used by the assessment gate.
[GitHub's variables reference](https://docs.github.com/en/actions/reference/workflows-and-actions/variables)
and
[secure use guidance](https://docs.github.com/en/actions/reference/security/secure-use)
inform the separation of private reports, public statements and CI trust
settings. Require
[protected branch checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
before promotion. Version 0.3.1 applied its seven-day limit to both types of
evidence. Version 0.3.2 keeps that limit only for independent closure
statements. See docs/assessment.md for scope-based reassessment. Verify the
trust boundary again for each deployment.
