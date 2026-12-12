# Glossary

The words this project uses, so that people and agents mean the same thing by
them. Project terms come first: the product's own language. Then the terms of
this repository, each with the doc that owns it.

## Project terms

The product's own words: its core entities (the nouns users see) and domain
terms. Fill this table in phase 0, from the core entities in `product/prd.md`,
and use each term the same way in UI copy, code names and docs.

| Term     | Meaning in this product | Used in           |
| -------- | ----------------------- | ----------------- |
| `<term>` | `<what it is>`          | `<UI, code, API>` |

## Repository terms

**Acceptance criterion.** A condition a story or plan must meet, written so a
test can check it. Each one gets tests for its happy path and edge cases
(`docs/testing.md`). A small change has one: its one sentence, which says what
will be true when it is done (`docs/workflow.md`, Modes).

**ADR.** Architecture decision record: one technical decision, its reasons and
its consequences, in `tech/decisions/` with the ID `ADR-<nnn>`
([naming.md](naming.md#records-and-ids)).

**`AGENTS.md`.** The one entry file: the rules every agent follows. The other
tools' entry files point to it ([agent-tools.md](agent-tools.md)).

**Barrel file.** An index file that only re-exports other files. Shared folders
have none; a module's `index.ts` is its public API, not a barrel
(`tech/architecture.md`).

**Context window.** The text a model can hold at once: instructions, files, tool
output and the conversation. `docs/context-and-memory.md` says how to keep it
small.

**Critical journey.** One of the one to three paths that must always work, such
as signing up or paying, listed in `product/prd.md`. Each has a smoke spec.

**Definition of done (DoD).** The 14 items that hold before work is called done
(`docs/definition-of-done.md`).

**Design token.** A named design value, such as a colour, a space, a font size
or a duration, kept as JSON in `design/tokens/`. `npm run tokens:build` writes
it as a CSS variable and as a TypeScript value (`design/tokens/README.md`). Not
the same as the tokens a model counts.

**DTCG.** The Design Tokens Community Group. The token files use a
`$value`/`$type` JSON format close to DTCG's, not the strict 2025.10 spec
(`design/tokens/README.md`, Format).

**Event.** A product analytics event, named `object_action` in the past tense,
such as `invoice_sent` ([analytics.md](analytics.md)).

**Gate.** The condition that ends a phase, such as the user's sign-off
(`docs/development-plan.md`).

**Gotcha.** A trap someone fell into, written down in `docs/memory/gotchas.md`
so the next session avoids it.

**Guardrail metric.** A number that must not get worse while the North Star
grows, such as the error rate (`product/metrics.md`).

**Handoff note.** The state of unfinished work, written so another session can
go on (`docs/context-and-memory.md`).

**Input metric.** A number the team can move within weeks, each a lever on the
North Star (`product/metrics.md`).

**MCP.** Model Context Protocol: an open protocol that connects agents to
outside tools and data. Rules for adding a server:
[agent-tools.md](agent-tools.md#mcp-servers).

**Mode.** How much process a request needs: Answer, Small change or Planned
change (`docs/workflow.md`).

**Module.** One feature in `src/modules/<name>/`: its logic, data and tests,
used by other code only through its `index.ts` (`tech/architecture.md`). In this
repository's docs a bare "module" means this; the `codebase-design` skill uses
the word for any unit with an interface, such as a function, a class or a
package. That skill's ban on "component", "service", "API" and "boundary"
applies to describing module design; Public API, Trust boundary and a React
component keep their meanings here.

**North Star metric.** The one number that best captures the value users get
from the product. Defined, with its input and guardrail metrics, in
`product/metrics.md`.

**PDL.** Product decision log: one product decision, the options and the reason,
in `product/decisions/` with the ID `PDL-<nnn>`.

**Phase.** One of six stages, from 0 Define to 5 Launch and learn, each ending
at a gate (`docs/development-plan.md`).

**Plan file.** The spec, task list and record of one Planned change, in
`docs/plans/` (`docs/plans/README.md`).

**Pointer file.** A tool's own entry file that only sends it to `AGENTS.md`,
such as `.github/copilot-instructions.md` ([agent-tools.md](agent-tools.md)).

**PRD.** Product requirements document: what the product does, for whom, and
what is in and out of scope (`product/prd.md`).

**Priority.** How much a capability, story or feature request matters to the
release: P0 must ship, P1 should, P2 could (`product/prd.md`, Scope).

**Progress file.** `docs/memory/progress.md`: what was done, what is next and
what is open, read at the start of every session.

**Public API.** The exports of a module's `index.ts`: the only part of a module
that other code may use.

**Regression test.** A test that reproduces a bug and fails before the fix
([testing.md](testing.md#bugs)).

**Server Component.** A React component that renders on the server and sends no
JavaScript to the browser; the default in the Next.js App Router
([coding-standards.md](coding-standards.md#react-and-nextjs)).

**Severity.** How bad an incident or a bug is, from SEV1, the worst, to SEV4
(`docs/runbooks/incident-response.md`, Triage). The bug report's four words,
Critical, High, Medium and Low, map to SEV1 to SEV4 in that order.

**Skill.** A procedure an agent loads when a task needs it: a folder in
`.agents/skills/` with a `SKILL.md`. `AGENTS.md` (Skills) says which skill fits
which task.

**Smoke spec.** A Playwright spec in `tests/e2e/`, tagged `@smoke`, that walks
one critical journey and runs axe ([testing.md](testing.md)).

**Subagent.** A separate agent session that does a broad search, a review or a
parallel draft and returns a short summary, so the main context stays small.

**Trust boundary.** A place where input reaches the server, such as a route
handler or a server action; input is validated there (`tech/security.md`).

**Two-user access test.** An integration test in which user B asks for user A's
record and gets 403 or 404 (`tech/security.md`, Access control).

**User story.** One thing a user needs, with acceptance criteria, in
`product/user-stories.md` with the ID `US-<nnn>`.

**Verify.** `npm run verify` runs every fast check, one line each, and must
pass; `npm run verify:full` adds the slow ones (`docs/git-and-ci.md`).

**Vertical slice.** One user story built end to end, from screen to data, with
its copy, events and tests, so it works on its own (`docs/development-plan.md`,
Phase 2). The `tdd` skill uses the words for one test and the code that makes it
pass (a tracer bullet); in this repository a vertical slice is a whole story.
