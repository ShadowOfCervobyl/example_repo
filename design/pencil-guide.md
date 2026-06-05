# Pencil.dev Design Guide

> **Pencil.dev** is the primary design tool for this project. It is an
> IDE-embedded AI design canvas that stores designs as `.pen` files directly in
> this repo, enabling Git-tracked, version-controlled design changes with zero
> handoff friction.

---

## What is Pencil.dev?

Pencil.dev is a **vibe design tool** built for the AI-first era:

- 🎨 **Visual canvas inside your IDE** (Cursor, VS Code) — design without
  leaving the codebase
- 🤖 **AI-generated designs** from natural language prompts via Claude Code /
  Cursor MCP
- 💾 **`.pen` files in Git** — design history tracked alongside code history
- ⚡ **Real code output** — designs compile to actual React/HTML/CSS, not just
  visual layers
- 🔄 **Figma import** — paste from Figma, preserve spacing/layers/styles
- 👥 **Agent swarm mode** — multiple AI agents collaborate on one canvas
  simultaneously

**Why Pencil.dev over Figma for this project:** Design files live in the repo,
versioned in Git, reviewed in PRs, and directly generate production component
code. Zero handoff. Design IS code.

---

## Install & Setup

```bash
# 1. Install the Pencil.dev extension in Cursor or VS Code
# Extension ID: pencil.pencil-dev (search in Extensions panel)

# 2. Install the Pencil.dev CLI (optional — for agent-driven design)
npm install -g @pencil-dev/cli

# 3. Add to MCP config to enable Claude Code integration
# See: ai/mcp/mcp-config.json — add the pencil MCP server
```

---

## File Conventions

```
design/
  pencil/                     ← ALL Pencil.dev source files live here
    screens/
      onboarding.pen          ← One .pen file per major screen/flow
      dashboard.pen
      settings.pen
    components/
      button-variants.pen     ← Component explorations
      card-designs.pen
    tokens/
      color-palette.pen       ← Token visualizations
```

**Naming:** `kebab-case.pen` matching the screen or component name. **Commit
.pen files:** Yes — they're JSON, diff-friendly, and essential project
artifacts.

---

## Design Workflow with Pencil.dev

### 1. Start from the Design Brief

Open `design/design-brief.md` and load as context in Pencil:

```
# Prompt for Pencil.dev AI:
Design a [screen/component] following this brief:
Brand: [adjectives from design-brief.md]
Colors: use CSS custom properties from design/tokens/tokens.json
Font: Inter, weights 400/500/600
Accessibility: WCAG 2.2 AA — include focus states
Dark mode: required
Component: [describe what you need]
```

### 2. Iterate in Canvas

- Manipulate elements visually on the canvas
- Prompt revisions: "Make the CTA button larger, use
  --token-color-brand-default"
- Use agent swarm for exploring multiple variants simultaneously

### 3. Export to Code

Pencil.dev generates production-ready components directly:

```bash
# Export a specific screen to React
pencil export design/pencil/screens/dashboard.pen --out src/components/dashboard/

# Or trigger via MCP from Claude Code:
# "Export the dashboard.pen design as a React component to src/components/dashboard/"
```

### 4. Token-Align the Output

AI-generated code from Pencil must be audited for token compliance:

```bash
# Check for hard-coded colors
grep -rE '#[0-9a-fA-F]{3,6}|rgb\(' src/components/dashboard/
```

Replace any found values with `var(--token-...)` from `design/tokens/`.

### 5. Update Component Library

After shipping, update `design/component-library.md` with the new component
status.

---

## MCP Integration (Pencil.dev ↔ Claude Code)

Add to `ai/mcp/mcp-config.json`:

```json
{
  "pencil": {
    "command": "npx",
    "args": ["-y", "@pencil-dev/mcp-server"],
    "description": "Pencil.dev design canvas — create, read, and export .pen design files"
  }
}
```

Then in a Claude Code session:

```
"Open design/pencil/screens/onboarding.pen and create a new signup step
 matching the design-brief.md aesthetic with our token system"
```

---

## Figma → Pencil Migration

If designs exist in Figma:

1. Copy frames from Figma (Cmd+C)
2. Paste into Pencil canvas (Cmd+V) — Pencil preserves styles and layers
3. Map Figma styles → CSS custom properties from `design/tokens/`
4. Commit the `.pen` file
5. Export to React component code

---

## Git Workflow for Design

```bash
# Design changes get their own branches
git checkout -b design/dashboard-redesign

# .pen files are committed like any other file
git add design/pencil/screens/dashboard.pen
git commit -m "design: redesign dashboard header (Pencil.dev)"

# Design PRs go through the same review process
# CODEOWNERS assigns @your-org/design as reviewer
```

---

## Resources

- **Pencil.dev:** [pencil.dev](https://pencil.dev)
- **Discord:** [Pencil.dev community](https://discord.gg/pencil-dev)
- **MCP docs:** [ai/mcp/README.md](../ai/mcp/README.md)
- **Design tokens:** [design/tokens/README.md](tokens/README.md)
- **AI design workflow (overview):**
  [design/ai-design-workflow.md](ai-design-workflow.md)
