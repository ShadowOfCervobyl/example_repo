# MCP Connector Card: pencil

**Package:** `@pencil-dev/mcp-server` (or Cursor Pencil extension MCP)
**Owner:** Design lead **Config:** `ai/mcp/mcp-config.json`

---

## Allowed Actions

- Read and export `.pen` design files under `design/pencil/`
- Create or update screens when design brief (M-D0) is approved
- Export assets for implementation reference

## Forbidden Actions

- NEVER overwrite human-owned design files without confirmation
- NEVER embed production secrets or PII in design canvases

## Scope Restrictions

- Design files in repo only — no external cloud accounts without connector
  approval

## Rollback Procedure

Revert `.pen` file via git; keep Figma/Pencil version history when available.

## Secrets Required

- None for local `.pen` files; cloud sync tokens in `.env.local` if used

## Notes

See `design/design-workflow.md`. Phantom paths in `design/ux-flows/` are
template examples until adopters create screens.
