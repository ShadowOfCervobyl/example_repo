# 🌀 Vibe Coding Template Repo

> **The AI-first project starter kit** — engineered for humans who orchestrate AI agents, not just write code.

This repository is a comprehensive, opinionated template for building software using **vibe coding** — the practice of guiding AI assistants through natural-language descriptions to generate, refine, and ship production-quality software. Every folder and file has a purpose. Nothing is a throwaway placeholder.

---

## Philosophy

> *"Vibe coding is when you fully give in to the vibes, embrace exponentials, and forget that the code even exists."*
> — Andrej Karpathy, February 2025

In practice, great vibe coding is **disciplined AI collaboration**, not blind trust. This template enforces:

- 🧠 **AI-first context** — every layer of the project feeds rich context to AI agents
- 📐 **Design-to-code traceability** — tokens flow from Figma → CSS → components
- 📝 **Living documentation** — docs stay in sync with code because AI updates them
- 🔐 **Human-in-the-loop gates** — security, architecture, and product decisions stay human-owned
- 🔄 **Iterate fast, review smart** — the describe–test–refine loop, made explicit

---

## Repository Map

```
.
├── CLAUDE.md                   # AI agent memory — read this first
├── AGENTS.md                   # Rules of engagement for AI agents
├── .cursor/rules/              # Cursor IDE rules
├── .windsurfrules              # Windsurf IDE rules
│
├── docs/                       # Meta guides & references
│   ├── vibe-coding-guide.md    # The philosophy & workflow
│   ├── anthropic-resources.md  # Courses, prompting best practices
│   ├── ai-tools-comparison.md  # Cursor vs Windsurf vs Claude Code etc.
│   └── glossary.md             # Terminology
│
├── product/                    # Product layer (WHY we're building)
│   ├── PRD.md                  # AI-first Product Requirements Document
│   ├── roadmap.md              # Now / Next / Later roadmap
│   ├── user-personas.md        # Who we're building for
│   ├── user-stories.md         # Epics & user stories with AC
│   ├── competitive-analysis.md # Market landscape
│   ├── metrics.md              # KPIs, OKRs, analytics plan
│   └── decisions/              # Product Decision Log (PDL)
│
├── design/                     # Design layer (HOW it looks & feels)
│   ├── design-brief.md         # Visual direction & brand personality
│   ├── design-system.md        # Component taxonomy & principles
│   ├── tokens/                 # Design tokens (W3C DTCG format)
│   ├── typography.md           # Type system
│   ├── color-palette.md        # Color system with dark mode
│   ├── component-library.md    # Component inventory & status
│   ├── figma-guide.md          # Figma workflow & AI handoff
│   ├── ux-flows/               # User flow diagrams
│   ├── accessibility.md        # WCAG 2.2 standards
│   └── ai-design-workflow.md   # Vibe design process
│
├── src/                        # Source code
│   ├── components/             # UI components (atomic design)
│   ├── lib/                    # Utilities & helpers
│   ├── hooks/                  # Custom hooks
│   ├── styles/                 # Global CSS & design token mappings
│   ├── types/                  # TypeScript types
│   └── config/                 # App configuration & feature flags
│
├── tech/                       # Technical architecture layer
│   ├── tech-stack.md           # Every technology, versioned & reasoned
│   ├── architecture.md         # System design & diagrams
│   ├── api-spec.md             # API contracts
│   ├── data-model.md           # Entity relationships
│   ├── security.md             # Security principles & AI code review checklist
│   ├── performance.md          # Performance budgets & targets
│   └── decisions/              # Architecture Decision Records (ADRs)
│
├── ai/                         # AI tooling & agent layer
│   ├── prompts/                # Reusable prompt library
│   ├── context/                # Additional context files for agents
│   ├── agents/                 # Agent workflow definitions
│   └── mcp/                    # Model Context Protocol config
│
├── tests/                      # Test suite
│   ├── unit/                   # Unit tests
│   ├── integration/            # Integration tests
│   ├── e2e/                    # End-to-end tests (Playwright)
│   └── accessibility/          # Automated a11y tests
│
├── .github/                    # CI/CD
│   ├── workflows/              # GitHub Actions
│   └── pull_request_template.md
│
├── infra/                      # Infrastructure & environments
└── scripts/                    # Developer utility scripts
```

---

## Quickstart

```bash
# 1. Clone and install
git clone <your-repo-url>
cd <repo-name>
bash scripts/setup.sh

# 2. Copy environment variables
cp .env.example .env.local

# 3. Start dev server
npm run dev

# 4. Run all checks
npm run lint && npm run typecheck && npm run test
```

---

## Working with AI Agents

This repo is optimized for use with:

| Tool | Purpose | Config file |
|------|---------|-------------|
| **Claude Code** | Autonomous coding agent | `CLAUDE.md` |
| **Cursor** | AI-powered IDE | `.cursor/rules/` |
| **Windsurf** | AI agentic editor | `.windsurfrules` |
| **v0 / Bolt** | UI scaffolding | `design/ai-design-workflow.md` |
| **MCP Servers** | Extend AI capabilities | `ai/mcp/` |

**Before starting any AI session:** point your agent at `CLAUDE.md` and `ai/context/codebase-map.md`. These two files dramatically improve output quality.

---

## Key Workflows

### Starting a New Feature
1. Create or update the user story in `product/user-stories.md`
2. Check the design tokens and component library in `design/`
3. Use the prompt in `ai/prompts/feature-prompt-template.md`
4. Follow the agent workflow in `ai/agents/feature-agent.md`
5. Raise PR using `.github/pull_request_template.md`

### Making a Design Change
1. Update tokens in `design/tokens/tokens.json`
2. Follow `design/ai-design-workflow.md` for the Figma → code flow
3. Run `scripts/validate-tokens.js` to ensure token validity
4. Review `design/accessibility.md` before shipping

### Making an Architecture Decision
1. Copy `tech/decisions/ADR-000-template.md`
2. Fill it in and link from `tech/architecture.md`
3. Update `tech/tech-stack.md` if a new technology is introduced

---

## Learning Resources

- 📖 [Vibe Coding Guide](docs/vibe-coding-guide.md) — Start here if you're new to vibe coding
- 🤖 [Anthropic Resources](docs/anthropic-resources.md) — Courses and prompting best practices
- 🛠️ [AI Tools Comparison](docs/ai-tools-comparison.md) — Picking the right tool for the right job
- 📚 [Glossary](docs/glossary.md) — Terms and definitions

---

## License

MIT — use freely, attribute kindly.
