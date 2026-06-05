# Anthropic Resources — Courses, Docs & Prompting Best Practices

> Curated reference list of official Anthropic learning resources and community
> guides.

---

## Official Courses

### Anthropic Academy

**URL:** [learn.anthropic.com](https://learn.anthropic.com) **Cost:** Free
(certificate on completion)

Courses available: | Course | Duration | Certificate |
|--------|----------|-------------| | AI Fluency | ~1hr | ✅ | | Building with
the Claude API | ~3hr | ✅ | | Model Context Protocol (MCP) | ~2hr | ✅ | |
**Claude Code in Action** | ~4hr | ✅ |

**Claude Code in Action** is the most relevant for developers:

- Claude Code CLI setup and workflow
- File manipulation and command execution
- Plan Mode and Thinking Mode for complex tasks
- Custom slash commands
- MCP server integration
- Context management strategies

---

### DeepLearning.AI: "Claude Code: A Highly Agentic Coding Assistant"

**URL:** [deeplearning.ai/short-courses/claude-code](https://deeplearning.ai)
**Cost:** Free **Duration:** ~2 hours

Key modules:

1. Exploring a RAG chatbot codebase with Claude Code
2. Refactoring Jupyter notebooks with agentic assistance
3. Building a web application from Figma mockups
4. Best practices for agentic coding loops

---

### Coursera: "Claude Code in Action" (Anthropic x Coursera)

**URL:** [coursera.org](https://coursera.org) **Format:** Self-paced,
certificate of completion

Learning objectives:

- Claude Code command-line interface mastery
- Effective context management
- Controlling conversation flow and interruptions
- Sub-agent architectures for complex tasks
- GitHub integration and PR workflows

---

## Official Anthropic Documentation

### Prompting Guides

| Resource                    | URL                                                                                                               | Key Topic          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------ |
| Prompt Engineering Overview | [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)            | Core techniques    |
| Be Clear and Direct         | [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct) | Clarity principles |
| Use Examples (Few-Shot)     | [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-examples)        | Example patterns   |
| Long Context Tips           | [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/long-context-tips)   | Context management |
| Extended Thinking           | [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking)                      | Complex reasoning  |

### Model Context Protocol (MCP)

- **Introduction:** [modelcontextprotocol.io](https://modelcontextprotocol.io)
- **MCP Servers:** Extend Claude's capabilities with file access, databases,
  APIs
- **Config for this project:** `ai/mcp/mcp-config.json`

---

## Key Prompting Principles (Summary)

### 1. Clarity Over Assumptions

Tell Claude _exactly_ what you want. Don't rely on inference.

```
❌ "Make it better"
✅ "Refactor this function to reduce nesting, improve type safety, and add a JSDoc comment"
```

### 2. Tell Claude What TO Do, Not What NOT To Do

```
❌ "Don't use markdown formatting"
✅ "Respond with plain text prose paragraphs only"
```

### 3. Use `<xml>` Tags for Structured Input

When providing multiple pieces of context:

```xml
<context>
  <project>Next.js 15 App Router, TypeScript strict</project>
  <file>src/components/UserCard.tsx</file>
</context>
<task>
  Add an optional `badge` prop that shows a notification count
</task>
<constraints>
  - Named export only
  - Use design tokens for colors
  - Add data-testid attribute
</constraints>
```

### 4. Long Context: Documents First, Query Last

Place long documents near the top of the prompt, instructions at the bottom.

```
[long document...]
---
Based on the document above, answer: [question]
```

### 5. CLAUDE.md for Project Memory

Claude Code reads `CLAUDE.md` at session start. Keep it:

- Under ~500 lines (use pointers to sub-docs for depth)
- Structured: Project → Architecture → Commands → Conventions → Gotchas
- Current: outdated CLAUDE.md is worse than none

### 6. Plan Mode for Complex Tasks

For multi-file changes:

```bash
claude --plan "Add user role management with admin panel"
# Reviews plan → Approves → Executes
```

### 7. Sub-CLAUDE.md Files for Large Projects

For large codebases, add `CLAUDE.md` files in subdirectories:

```
src/auth/CLAUDE.md        # Auth-specific context
src/payments/CLAUDE.md    # Payment-specific context
```

---

## Community Cheat Sheets & Resources

- **Awesome Claude Prompts:**
  [github.com/anthropics/awesome-claude-prompts](https://github.com)
- **MCP Servers Community:**
  [github.com/punkpeye/awesome-mcp-servers](https://github.com)
- **r/ClaudeAI:** [reddit.com/r/ClaudeAI](https://reddit.com/r/ClaudeAI)
- **Anthropic Discord:** [discord.gg/anthropic](https://discord.gg)

---

## Recommended Reading Order for New Team Members

1. ▶ Start: [docs/vibe-coding-guide.md](vibe-coding-guide.md) — This project's
   workflow
2. ▶ Course: [Claude Code in Action](https://learn.anthropic.com) — Hands-on
   fundamentals
3. ▶ Read: [CLAUDE.md](../CLAUDE.md) + [AGENTS.md](../AGENTS.md) — How AI
   operates here
4. ▶ Reference: [Anthropic Prompting Guide](https://docs.anthropic.com) — When
   stuck
5. ▶ Advanced: [MCP Introduction](https://modelcontextprotocol.io) — Extending
   agents
