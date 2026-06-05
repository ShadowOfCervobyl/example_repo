# MCP Connector Card: filesystem

**Package:** `@modelcontextprotocol/server-filesystem` **Owner:** Engineering
lead **Config:** `ai/mcp/mcp-config.json`

---

## Allowed Actions

- Read files under the project workspace root
- Write or patch files when the human has approved implementation mode
- List directories for targeted navigation (not full-tree dumps)

## Forbidden Actions

- NEVER read `.env`, `.env.local`, or credential files into prompts without
  redaction
- NEVER write outside the repository root configured for the server
- NEVER delete files marked `<!-- HUMAN-OWNED -->` without explicit confirmation

## Scope Restrictions

- Local workspace only — no arbitrary system paths

## Rollback Procedure

Revert via `git checkout -- <path>` or restore from the last human-approved
checkpoint commit.

## Secrets Required

- None

## Notes

Prefer `grep` and partial reads over loading entire directories into context
(`docs/development-plan.md` §11).
