# MCP Connector Card Template

> Copy this template for every configured MCP server. Store completed cards in
> `ai/mcp/cards/[server-name].md`. Agents must not take actions outside a
> server's Allowed Actions list.

---

## Template

```markdown
# MCP Connector Card: [Server Name]

**Package:** `@modelcontextprotocol/server-[name]` **Owner:** [Person or team
responsible] **Config:** `ai/mcp/mcp-config.json`

---

## Allowed Actions

- [Specific action 1 — be precise]
- [Specific action 2]

## Forbidden Actions

- NEVER perform destructive operations (delete, drop, truncate) without explicit
  human confirmation in the current session
- NEVER read untrusted user data into a prompt without sanitisation first
- NEVER operate on the production environment unless explicitly stated
- [Any server-specific forbidden actions]

## Scope Restrictions

- [Environment limitation, e.g., "staging DB only — never production"]
- [Data access limitation, e.g., "read-only access to public schema"]

## Rollback Procedure

[Describe how to undo actions taken by this server if something goes wrong]

## Secrets Required

- `[ENV_VAR_NAME]` — [description, stored in `.env.local`]

## Notes

[Any additional context, known quirks, or usage guidance]
```

---

## Completed Cards

| Server     | Card                         | Environment  | Status |
| ---------- | ---------------------------- | ------------ | ------ |
| filesystem | `ai/mcp/cards/filesystem.md` | Local        | Active |
| github     | `ai/mcp/cards/github.md`     | Remote       | Active |
| postgres   | `ai/mcp/cards/postgres.md`   | Staging only | Active |

---

## MCP Security Rules (apply to all servers)

- An agent may only invoke actions listed in a server's **Allowed Actions**
- Any action not in the list requires explicit human confirmation in the current
  session
- Bound all recursive or looping agent calls with `MAX_ITERATIONS` — unbounded
  loops spiral into destruction
- Never allow an MCP server to read unsanitised user input into a prompt
- Forbidden MCP domains (not declared in `mcp-config.json`) must not be used

---

## Adding a New MCP Server

1. Find the package on npmjs.com (do not assume it exists — verify)
2. Create a connector card: copy this template to
   `ai/mcp/cards/[server-name].md`
3. Add entry to `ai/mcp/mcp-config.json`
4. Add the server to the table above
5. Get human approval before enabling in any production-adjacent environment
6. Add any required secrets to `.env.example` with documentation
