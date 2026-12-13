# Skills

Each folder here holds one skill: a `SKILL.md` and the files it links.
`AGENTS.md` (Skills) says which skill fits which task, and `docs/workflow.md`
names each skill at the step that uses it. Where a skill disagrees with
`AGENTS.md` or the docs it indexes, `AGENTS.md` and those docs win. This file
records where each skill comes from, its licence and what was changed here.
`docs/agent-tools.md` (Skills) gives the format and the limits
`npm run check:docs` checks. A path in a skill names a file in that skill's
folder when the file is there, otherwise a path from the repository root, as
`check:docs` reads it (`scripts/lib/doc-refs.mjs`).

## Repository and project skills

All agents load the sixteen mandatory skills listed first in `AGENTS.md`. They
include the locked skill-creator, grill-me and handoff procedures below.
Project-specific architecture, stack and design skills evolve with each accepted
decision. See `docs/agent-tools.md` for lifecycle and checks.

The new procedures are original syntheses under the template licence. They
consolidate local product, research, engineering, operations, data, assurance,
platform, growth, visual, media and knowledge workflows. No personal memory,
plugin code or vendor credentials are included. The existing licensed procedures
below retain their individual terms. Copywriting and official Claude plugin
imports are excluded.

The compact entry skills for Ponytail, Deslop, Orwell Writing, repo memory and
context budget retain longer procedures as guide.md files beside their entry
points. Unslop covers code, UI and prose. Caveman governs brief handoffs. Token
efficiency limits reads and repeated work. The original source details below
refer to the extended guides where present.

## Locked adaptations

These three shared skills load on every entry. Local adaptations condense the
original procedures and use this repository's evidence and privacy rules.

- `skill-creator` adapts Anthropic's `skills/skill-creator` at
  `anthropics/skills@c82f95bc9d46711013adb11f692bcd915f559ce0`. Apache-2.0 is in
  `skill-creator/LICENSE.txt`. The evaluation guide replaces vendor tooling with
  repository checks. No external runner is installed.
- `grill-me` and `handoff` adapt `skills/productivity/` from
  `mattpocock/skills@7dd7987c1ed67ba8703b93955830fc755546ec21`. See
  `grilling/LICENSE` for Matt Pocock's MIT notice. The first uses our existing
  interview procedure. The second uses tracked project progress instead of
  leaving a temporary transcript.

## Retained procedures

| Skill                | Purpose                                                             | Source                                                                                          | Licence    | Local changes                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ponytail`           | Make the smallest change that fully works                           | DietrichGebert/ponytail@14f133a35df6c6e629faaec19135c0aa79d05665 `skills/ponytail`              | MIT        | `SKILL.md` frontmatter: `argument-hint` moved under `metadata`, value unchanged; body: skipped work goes under "What is partial or open" in the report; bug fixes and other behaviour changes start with a failing test; a shortcut's limit is a follow-up in `docs/memory/progress.md`; a vague request is asked about first (`docs/workflow.md`, Unclear requests)                          |
| `tdd`                | Work test first: red, green, refactor                               | mattpocock/skills@26fa27ad68141638ee4bc87a99b37dbca79a13da `skills/engineering/tdd`             | MIT        | `SKILL.md`: the description names any behaviour change; reads the Project terms in `docs/glossary.md`, not `GLOSSARY.md`; seams come from the plan or the small change, with happy-path and edge-case tests, and the user is asked only about a seam neither names; reads `codebase-design` instead of calling a Skill tool; refactors at the end of each cycle, not at a `code-review` stage |
| `grilling`           | Question the user until a request or plan is clear                  | mattpocock/skills@26fa27ad68141638ee4bc87a99b37dbca79a13da `skills/productivity/grilling`       | MIT        | none                                                                                                                                                                                                                                                                                                                                                                                          |
| `diagnosing-bugs`    | Find the cause of a bug, a failure or a slowdown                    | mattpocock/skills@26fa27ad68141638ee4bc87a99b37dbca79a13da `skills/engineering/diagnosing-bugs` | MIT        | `SKILL.md`: reads the Project terms in `docs/glossary.md`, not `GLOSSARY.md`; the regression test is required, and with no correct seam the agent asks the user; throwaway prototypes are deleted                                                                                                                                                                                             |
| `codebase-design`    | Design deep modules, their interfaces and seams                     | mattpocock/skills@26fa27ad68141638ee4bc87a99b37dbca79a13da `skills/engineering/codebase-design` | MIT        | `DESIGN-IT-TWICE.md`: the Project terms in `docs/glossary.md` replace `GLOSSARY.md`; `DEEPENING.md`: old tests stay until the code they cover goes, as `check:tests` reports                                                                                                                                                                                                                  |
| `frontend-design`    | Propose visual options for the user in phase 1                      | anthropics/skills@c82f95bc9d46711013adb11f692bcd915f559ce0 `skills/frontend-design`             | Apache-2.0 | none                                                                                                                                                                                                                                                                                                                                                                                          |
| `orwell-writing`     | Write docs and prose in plain, concrete English                     | the template owner's own skill                                                                  | MIT        | owner and harness references removed; description cut from 447 to 376 characters, without "product copy"; `license: MIT` added; spelling keeps the file's variant, not American English                                                                                                                                                                                                       |
| `deslop`             | Strip generic machine-written patterns before review                | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `context-budget`     | Keep context small and long work resumable                          | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `repo-memory`        | Run session start and end; keep progress, gotchas and handoff notes | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `plan-a-change`      | Write the plan file for a Planned change, then work it              | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `independent-review` | Review the plan and the diff in a fresh context                     | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `product-definition` | Fill the `product/` templates with the user in phase 0              | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `design-system`      | Change tokens, icons and components through the token pipeline      | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `accessibility`      | Build and check UI to WCAG 2.2 AA, with the axe smoke specs         | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |
| `analytics-tracking` | Add, rename or remove a typed analytics event                       | original                                                                                        | MIT        | n/a                                                                                                                                                                                                                                                                                                                                                                                           |

Copyright holders and licence terms are in `THIRD_PARTY_NOTICES.md`. When you
add, remove or change a skill, update its row here.

## Refresh a copied skill

The seven skills with an upstream commit in the table can be refreshed:

1. Clone the upstream repository outside this one and check out the new commit.
2. Read what changed since the pinned commit
   (`git diff <pinned> <new> -- <path>` in the clone), and check the licence
   file, wherever upstream keeps it. If the licence changed, stop and ask the
   user.
3. Replace the files in `.agents/skills/<name>/` with the upstream files at the
   new commit, and keep the licence file. Prettier skips skill folders
   (`.prettierignore`), so the files keep their upstream formatting.
4. Re-apply the local changes in the table. Adapt any new link to a skill or
   file this repository does not have, and add each new change to the table. A
   changed `frontend-design` file must say that it was changed (Apache-2.0,
   section 4(b)).
5. Put the new commit in the table and in `THIRD_PARTY_NOTICES.md`, in both the
   link and the Commit column.
6. Run `npm run check:docs` (frontmatter, description length, listing budget,
   paths, the Skills list in `AGENTS.md`) and `npm run verify`, then commit the
   refresh on its own.

## The `.claude/skills` link

Claude Code reads project skills from `.claude/skills`, and its docs never
mention `.agents/skills` (`docs/research/agentic-repo-practices.md`, Skills and
always-loaded rules), so `.claude/skills` is a symlink to `.agents/skills`. On
Windows, git creates the link only when `core.symlinks` is set before checkout
(`docs/agent-tools.md`, Claude Code).

Copilot and Cursor read skills from both `.agents/skills` and `.claude/skills`
(`docs/research/agentic-repo-practices.md`, Skills and always-loaded rules), so
through the link they may list each skill twice. No source says whether they
de-duplicate, and that has not been checked; confirm it before you rely on it.

### Progressive guidance

The diagnosis, TDD, design system, accessibility, codebase design and analytics
procedures have short entry files for routine questions. The prior instructions
remain in each skill's guide.md with their existing provenance and license
terms. Read the full guide for implementation, review and detailed advice. The
GAM reader is optional. See `docs/agent-tools.md`.
