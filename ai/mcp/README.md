# MCP Servers — Model Context Protocol

> MCP (Model Context Protocol) extends AI agents with tools that connect to
> external systems. Config file: `ai/mcp/mcp-config.json` Docs:
> [modelcontextprotocol.io](https://modelcontextprotocol.io)

---

## Configured Servers

Each server has a **connector card** in `ai/mcp/cards/` (allowed actions,
forbidden actions, owner). See `ai/mcp/connector-card-template.md` before
enabling a server.

| Server       | Connector card               |
| ------------ | ---------------------------- |
| `filesystem` | `ai/mcp/cards/filesystem.md` |
| `github`     | `ai/mcp/cards/github.md`     |
| `postgres`   | `ai/mcp/cards/postgres.md`   |
| `pencil`     | `ai/mcp/cards/pencil.md`     |

### `filesystem`

Local file system access for reading and writing project files.

- **Package:** `@modelcontextprotocol/server-filesystem`
- **Use:** When Claude Code needs to read/write files outside Cursor's context

### `github`

GitHub API access — create PRs, read issues, check CI status.

- **Package:** `@modelcontextprotocol/server-github`
- **Requires:** `GITHUB_TOKEN` env var
- **Use:** "Create a draft PR for this branch", "Check CI status on PR #42"

### `postgres`

Direct database query access for exploration and debugging.

- **Package:** `@modelcontextprotocol/server-postgres`
- **Requires:** `DATABASE_URL` env var (use staging DB, never production)
- **Use:** "Show me all users with role=admin", "Debug this query"

### `pencil` ⭐ Design Tool

Pencil.dev AI design canvas — create, read, edit, and export `.pen` design
files.

- **Package:** `@pencil-dev/mcp-server`
- **Design files:** `design/pencil/` in the repo
- **Guide:** `design/design-workflow.md` (tool-neutral)
- **Use:** "Design a dashboard screen in Pencil.dev matching our design brief",
  "Export onboarding.pen as a React component"

---

## Setup

```bash
# Load MCP config in Claude Code session
# Claude Code auto-discovers mcp-config.json in supported locations.
# Or specify explicitly:
claude --mcp-config ai/mcp/mcp-config.json

# Verify MCP servers are active
claude mcp list
```

---

## Adding a New MCP Server

1. Find the server package (search [npmjs.com](https://npmjs.com) for
   `@modelcontextprotocol/server-*`)
2. Add entry to `mcp-config.json`
3. Test: `claude mcp list` and confirm the server appears
4. Update this README table
5. If it requires secrets, add to `.env.example` with documentation
