# Agent IDE Matrix

> How each AI tool loads this template's rules. **Canonical policy** lives in
> `docs/development-plan.md` and `AGENTS.md` — IDE configs only point to it.

---

## Tool mapping

| IDE / agent      | Config surface                     | Session start (required)                                                | Write policy                            |
| ---------------- | ---------------------------------- | ----------------------------------------------------------------------- | --------------------------------------- |
| **Cursor**       | `.cursor/rules/*.mdc`, `AGENTS.md` | `CLAUDE.md` + `docs/development-plan.md` + `ai/context/codebase-map.md` | Agent mode: full writes per `AGENTS.md` |
| **Claude Code**  | `CLAUDE.md`, `AGENTS.md`           | Same as Cursor                                                          | Follow `AGENTS.md` hard limits          |
| **Other agents** | `ai/prompts/system-prompt.md`      | Load development plan §11 (skills-first)                                | Ask before multi-file changes           |

---

## READ-ONLY vs implementation mode

Some workflows declare **READ-ONLY** until the human says `apply this`. That
applies to the **session contract**, not the IDE:

- **READ-ONLY session:** no file writes, no commits, no hook bypass — suggest
  only.
- **Agent / implementation mode:** may edit per `AGENTS.md` autonomy and
  approval tables.

Always state which mode applies at session start.

---

## Mandatory for all tools

1. **Skills-first** — `docs/development-plan.md` §11 before broad reads or code.
2. **Never `--no-verify`** on commit or push.
3. **ESLint zero warnings** — `npm run lint` with `--max-warnings 0`.
4. **Template phase** — while `.template-ci` exists, use `npm run ci:template`
   on push.

---

## Related

- [AGENTS.md](../AGENTS.md) — hard limits and skill routing
- [docs/start-a-new-project.md](start-a-new-project.md) — setting up a new
  project
- [ai/mcp/README.md](../ai/mcp/README.md) — MCP connector cards
