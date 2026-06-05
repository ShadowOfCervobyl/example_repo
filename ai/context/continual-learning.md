# Continual Learning — Agent Context

> This file describes how AI agents should build and maintain their
> understanding of the project across sessions. Read at session start. Update
> when the project evolves.

---

## Purpose

AI agents working in this repository must actively maintain project context
rather than relying solely on initial training or stale memory. Each session
should leave the project's context files in a slightly better state than it
found them.

---

## Session Start Ritual

1. Load `CLAUDE.md` — stack snapshot, commands, conventions
2. Load `ai/context/codebase-map.md` — current directory structure
3. Load `docs/development-plan.md` — implementation rules and checklist
4. Load `ai/context/gotchas.md` — known footguns before touching complex areas
5. For the work area, load the relevant reference (see `AGENTS.md` § Context
   Loading)

**Verify before trusting memory:** File paths, function names, and module
structures recalled from prior context may be stale. Run `find` or `grep` to
confirm before recommending.

---

## During Implementation

- Note any architectural decision that is not yet documented in
  `tech/architecture.md`
- Note any new pattern that diverges from `NAMING_CONVENTIONS.md`
- Note any footgun discovered — write it down immediately rather than at session
  end
- Do not update docs for behavior that has not yet shipped and passed CI

---

## Session End Ritual

After any implementation task:

| Condition                             | Action                              |
| ------------------------------------- | ----------------------------------- |
| Directory structure changed           | Update `ai/context/codebase-map.md` |
| New footgun discovered                | Add to `ai/context/gotchas.md`      |
| New architectural pattern established | Update `tech/architecture.md`       |
| New naming convention or deviation    | Update `NAMING_CONVENTIONS.md`      |
| New dependency added (approved)       | Update `tech/tech-stack.md`         |

Never update docs for shipped behavior until CI is green.

---

## What to Track

Good candidates for `gotchas.md`:

- Patterns that AI agents consistently get wrong in this codebase
- Framework-specific behaviors that differ from the default expectation
- Environment variable requirements that are easy to miss
- Test configuration quirks
- Auth or session patterns that are project-specific

Good candidates for `codebase-map.md` updates:

- New top-level directories
- New feature domains in `src/components/`
- New shared utilities added to `src/lib/`
- New test directories or test utilities

---

## Calibration Check

If recalled information conflicts with what is actually in the codebase:

1. Trust the codebase — code and files are ground truth
2. Update the relevant context file to reflect the current state
3. Do not recommend something that no longer exists

If a recalled path or function is not found:

1. Run `find . -name "*.ts" | xargs grep "functionName"` to locate it
2. If it was removed, note this in the relevant context file
3. Proceed with the current state, not the recalled state

---

## External Skills — Update Protocol

Agents rely on skill playbooks stored at
`$HOME/.agents/skills/<skill-name>/SKILL.md`.

| Condition                                  | Action                                         |
| ------------------------------------------ | ---------------------------------------------- |
| Skills not updated in 7+ days              | Run `npx skills update -g -y` at session start |
| `$HOME/.agents/skills-update.retry` exists | Run `npx skills update -g -y` immediately      |
| Skill file not found for task type         | Act as domain expert for that area             |

This keeps domain guidance current without year-locking the docs.

---

## Related

- `ai/context/codebase-map.md` — directory navigation
- `ai/context/gotchas.md` — known footguns
- `NAMING_CONVENTIONS.md` — naming and pattern conventions
- `AGENTS.md` — full agent rules including context loading, skill routing, and
  escalation
