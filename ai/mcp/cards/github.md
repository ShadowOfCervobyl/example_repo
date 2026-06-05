# MCP Connector Card: github

**Package:** `@modelcontextprotocol/server-github` **Owner:** Engineering lead
**Config:** `ai/mcp/mcp-config.json`

---

## Allowed Actions

- Read PR status, checks, and review comments
- Create **draft** PRs when the human requests
- List issues and search repository metadata

## Forbidden Actions

- NEVER merge to `main` without human approval
- NEVER force-push or delete branches without explicit confirmation
- NEVER expose `GITHUB_TOKEN` in logs or committed files

## Scope Restrictions

- Repository scope limited to the configured org/repo
- No production deployment triggers via API

## Rollback Procedure

Close draft PRs or revert merges per `CONTRIBUTING.md` and branch protection
rules.

## Secrets Required

- `GITHUB_TOKEN` — fine-scoped PAT or Actions token in CI only

## Notes

Use `gh` CLI in automation when MCP is unavailable; same branch policy applies.
