# Glossary — Vibe Coding Terminology

> Terms and definitions used across this project and the broader vibe coding
> community. Alphabetically sorted.

---

## Project terms

The product's own words: its core entities (the nouns users see) and domain
terms. Fill this table in phase 0, from the core entities in `product/prd.md`,
and use each term the same way in UI copy, code names and docs.

| Term     | Meaning in this product | Used in           |
| -------- | ----------------------- | ----------------- |
| `<term>` | `<what it is>`          | `<UI, code, API>` |

---

## A

**Agentic Coding** AI-driven development where an agent plans, executes, and
iterates on code autonomously with minimal human intervention. Contrast with
_pair programming mode_ where human directs each step. See: Claude Code Plan
Mode, Cursor Agent mode.

**Agent Workflow** A defined sequence of steps an AI agent follows to complete a
task type. See `ai/agents/` for this project's workflow definitions.

**Architecture Decision Record (ADR)** A document capturing a significant
architectural choice, its context, and consequences. Stored in
`tech/decisions/`. Template: `ADR-000-template.md`.

---

## C

**CLAUDE.md** A markdown file read by Claude Code (and compatible tools) at the
start of each session. Acts as persistent AI memory — contains project overview,
architecture map, common commands, conventions, and pointers to deeper docs.
Analogous to `README.md` but optimized for AI agents, not humans.

**Context Engineering** The practice of curating and structuring information fed
to an AI agent to maximize output quality. Includes CLAUDE.md, XML tags,
progressive disclosure, and sub-agent architectures.

**Context Window** The maximum number of tokens an LLM can process in a single
interaction. Relevant for long coding sessions — see `docs/vibe-coding-guide.md`
for context management strategies.

**Token Efficiency (LLM)** Discipline for preserving context window: progressive
doc loading, targeted `grep`/`read`, skills-first routing — not duplicating
policy in prompts. Canonical: `docs/development-plan.md` §11. **Not** the same
as design tokens.

**Skill Routing** Mandatory practice of loading domain skills
(`$HOME/.agents/skills/` or Cursor plugins) before implementation when a skill
might apply. See `AGENTS.md` § Skill Routing and `docs/development-plan.md` §11.

**CRAFT Framework** A prompting structure: Context, Role, Action, Format, Tone &
Constraints. Used as the baseline for feature prompts in this project. See
`ai/prompts/feature-prompt-template.md`.

---

## D

**Design Token** A named design decision stored as a variable (color, spacing,
radius, font). The single source of truth for visual values across design tools
(Figma) and code (CSS custom properties `--token-*`). Format in this project:
W3C DTCG JSON. See `design/tokens/README.md`. Distinct from **token efficiency**
(LLM context).

**Describe–Test–Refine Loop** The core iteration cycle of vibe coding: describe
intent → AI generates → human tests and reviews → refine and repeat. Each loop
should take < 5 minutes.

**DTCG (Design Token Community Group)** W3C working group that defines the
standard JSON format for design tokens. Format used in
`design/tokens/tokens.json`.

---

## F

**Feature-Sliced Design (FSD)** A frontend architecture methodology organizing
code by feature/domain rather than technical type. Used as inspiration for
`src/` folder organization.

**Few-Shot Prompting** Providing the AI with 2–5 examples of desired behavior
before asking it to perform the task. Reliably improves output consistency and
format. Use `<example>` XML tags.

---

## M

**MCP (Model Context Protocol)** An open standard by Anthropic for connecting AI
agents to external tools, databases, and services. Config:
`ai/mcp/mcp-config.json`. Docs:
[modelcontextprotocol.io](https://modelcontextprotocol.io).

**Minimal Footprint Principle** Agent behavior guideline: do the minimum
necessary to complete the task. Prefer targeted edits over file-wide rewrites.
Prefer modifying existing patterns over introducing new ones. Defined in
`AGENTS.md`.

---

## N

**North Star Metric (NSM)** The one number that best captures the value users
get from the product. Defined, with its input and guardrail metrics, in
`product/metrics.md`.

---

## P

**PDL (Product Decision Log)** A document recording a significant product
decision, context, alternatives considered, and rationale. Stored in
`product/decisions/`. Template: `product/decisions/pdl-000-template.md`.

**Plan Mode** A Claude Code feature (`claude --plan`) that generates and
displays a change plan for human review before any files are modified. Essential
for multi-file agentic changes.

**PRD (Product Requirements Document)** A document defining what a product or
feature should do and for whom. In vibe coding, evolves into an **AI-first PRD**
that also serves as structured context for AI code generation. See
`product/prd.md`.

**Progressive Disclosure** Context loading strategy: load minimal high-level
context first (CLAUDE.md), and load specific deep-context files
(tech/security.md, design/tokens/tokens.json) only when the task requires them.
Prevents context window overflow.

**Prompt Engineering** The discipline of designing inputs to AI systems to
reliably produce high-quality outputs. Covers clarity, structure, constraints,
examples, and context management.

---

## R

**RAG (Retrieval-Augmented Generation)** Architecture where an AI retrieves
relevant information from a knowledge base before generating a response. Used in
AI assistants that need to answer questions from large document sets.

**Rules File** IDE-specific configuration that automatically loads conventions,
constraints, and instructions for AI assistants. In Cursor:
`.cursor/rules/*.mdc`.

---

## S

**Server Component** A React component that runs on the server (no browser
JavaScript). Default in Next.js App Router — preferred for data fetching,
layout, and static content. Add `'use client'` only when state/effects are
needed.

**System Prompt** Instructions given to an AI model that shape its behavior for
all interactions in a session. In this project: `ai/prompts/system-prompt.md`.

---

## T

**Thinking Mode** A Claude feature (Extended Thinking) where Claude reasons
step-by-step before answering. Enabled with `"thinking": {"type": "enabled"}` in
API calls, or `claude --think` in Claude Code. Best for architecture planning
and complex debugging.

---

## V

**Vibe Coding** Term coined by Andrej Karpathy (February 2025). A development
approach where the developer describes intent in natural language, AI generates
code, and the developer tests/refines. Emphasizes speed, iteration, and AI
collaboration over manual implementation.

**Vibe Designing** Extension of vibe coding to the design phase — defining the
desired "feeling" and letting AI tools (v0, Figma AI, Midjourney) generate
design options that are then iterated on. See `design/ai-design-workflow.md`.
