# AI Tools Comparison — Picking the Right Tool for the Job

> A practical reference for when to use each AI tool in a vibe coding workflow.
> Updated: March 2026.

---

## Quick Reference Matrix

| Tool | Best For | Context | Code Gen | UI | Autonomous | Cost |
|------|---------|---------|----------|-----|------------|------|
| **Claude Code** | Autonomous coding agent | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | API |
| **Cursor** | AI-powered IDE pair | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | $20/mo |
| **Windsurf** | Multi-file coordinated changes | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | $15/mo |
| **Pencil.dev** | IDE-embedded vibe design | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free (EA) |
| **GitHub Copilot** | Inline autocomplete | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | $10/mo |
| **v0 (Vercel)** | UI scaffold from description | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | Free+|
| **Bolt.new** | Full-stack scaffolding | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free+|

---

## Pencil.dev ⭐ — Primary Design Tool for This Project
**URL:** [pencil.dev](https://pencil.dev)
**Install:** Cursor/VS Code extension: `pencil.pencil-dev`

### What Makes It Different
Pencil.dev is **not** a separate design app. It's an AI design canvas that lives **inside your IDE**, stores designs as `.pen` JSON files in your Git repo, and generates real React/CSS code — not just visual layers. Zero handoff.

```
Traditional: Figma (design) → Export → Dev implements → Drift
Pencil.dev:  Canvas in IDE → .pen in Git → Export React → Deploy
```

### Strengths
- Designs are committed alongside code — reviewed in PRs, diffable, branchable
- AI prompts generate designs that immediately compile to production components
- Connects to Claude Code via MCP (`@pencil-dev/mcp-server`)
- Paste from Figma directly (preserves styles, spacing, layers)
- Agent swarm mode — multiple AI agents collaborate on one canvas
- Free during early access

### Weaknesses
- Early-stage product — expect rough edges
- Smaller community vs Figma
- Design → code export may require token-alignment post-export

### When to Use
- Designing any new screen or component
- Exploring design variants from a brief
- Updating existing designs (open the `.pen` file in Cursor)
- AI-driven design generation via Claude Code MCP

### Config in This Repo
→ `design/pencil-guide.md` (full workflow guide)
→ `design/pencil/` (all `.pen` source files)
→ `ai/mcp/mcp-config.json` (Pencil.dev MCP entry)

---

## Claude Code
**Install:** `npm install -g @anthropic-ai/claude-code`

### Strengths
- Reads entire codebase natively — best project-wide context
- Autonomous multi-step task execution + Plan Mode
- MCP server support (filesystem, GitHub, Pencil.dev, PostgreSQL)
- Best for refactoring, documentation, complex debugging

### When to Use in This Project
- Large refactors spanning many files
- Generating comprehensive documentation
- Triggering Pencil.dev design generation via MCP
- Complex bug investigations

### Config in This Repo
→ `CLAUDE.md` (primary config)
→ `ai/mcp/mcp-config.json` (MCP servers: filesystem, GitHub, Postgres, Pencil.dev)
→ `ai/prompts/system-prompt.md`

---

## Cursor
**URL:** [cursor.com](https://cursor.com)

### Strengths
- Familiar VS Code UX — low adoption friction
- Composer/Agent mode for multi-file edits
- `.cursor/rules/` auto-loads per project
- Houses Pencil.dev extension for in-IDE design

### When to Use
- Day-to-day feature development
- UI component iteration after Pencil.dev export
- Real-time code review

### Config in This Repo
→ `.cursor/rules/project.mdc`
→ `.cursor/rules/design.mdc`

---

## Windsurf (by Codeium)
**URL:** [codeium.com/windsurf](https://codeium.com/windsurf)

### Strengths
- Cascade: understands project tree before acting
- Excellent at coordinated multi-file refactors
- Flow persistence across sessions

### Config in This Repo
→ `.windsurfrules`

---

## v0 by Vercel
**URL:** [v0.dev](https://v0.dev)

### When to Use
- Rapid UI prototyping when Pencil.dev isn't available
- Generating Shadcn-compatible component scaffolds
- Alternative exploration for UI direction

### Workflow with This Project
1. Describe component using `design/design-brief.md` as reference
2. Copy output → `src/components/[feature]/`
3. Token-align: replace hard-coded colors with `var(--token-*)`

---

## Recommended Tool Stack for This Project

```
Design Intent → Pencil.dev (in Cursor IDE) ──────────────────┐
                    │ .pen export                              │
                    ▼                                          ▼
Feature Dev → Cursor (daily driver, rules auto-load) ─────────┤
                                                               ▼
Complex Tasks → Claude Code (autonomous, MCP: Pencil + DB) ───┤
                                                               ▼
CI Review → .github/workflows/ci.yml (automated quality gate)
```
