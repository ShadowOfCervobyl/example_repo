# MCP Connector Card: postgres

**Package:** `@modelcontextprotocol/server-postgres` **Owner:** Engineering lead
/ DBA **Config:** `ai/mcp/mcp-config.json`

---

## Allowed Actions

- **Read-only** `SELECT` queries against **staging** or local dev databases
- Explain query plans for debugging (no production)

## Forbidden Actions

- NEVER `INSERT`, `UPDATE`, `DELETE`, `DROP`, or `TRUNCATE` without explicit
  human confirmation in the current session
- NEVER connect to **production** `DATABASE_URL`
- NEVER paste query results containing PII into prompts without redaction

## Scope Restrictions

- Staging or local dev only — see `tech/security.md` MCP Postgres guidance
- Parameterised queries only when agents generate SQL

## Rollback Procedure

Restore from staging backup or re-run migrations on dev — never mutate prod from
an agent session.

## Secrets Required

- `DATABASE_URL` — staging/local only in `.env.local`

## Notes

Schema changes require human-approved migrations, not ad-hoc MCP DDL.
