# Documentation Index

> Everything about this project, in one place. **Start here, then follow
> pointers — never duplicate content across files.**

---

## Start Here

| Step | File                             | Purpose                                                       |
| ---- | -------------------------------- | ------------------------------------------------------------- |
| 1    | `docs/development-plan.md`       | **Required before any implementation** — the binding contract |
| 2    | `CLAUDE.md`                      | AI session memory, stack, commands                            |
| 3    | `ai/context/codebase-map.md`     | Directory navigation map                                      |
| 4    | `docs/00-context/vision.md`      | Why we're building this                                       |
| 5    | `product/PRD.md`                 | What we're building                                           |
| 6    | `NAMING_CONVENTIONS.md`          | All naming rules                                              |
| 7    | `CONTRIBUTING.md`                | How to contribute                                             |
| 8    | `docs/template-customization.md` | **Adopter guide** — M0–M6 milestones                          |
| 9    | `docs/compliance-checklist.md`   | Maintainer/adopter doc audits                                 |

---

## By persona

| Persona                   | Start here                                                                |
| ------------------------- | ------------------------------------------------------------------------- |
| **Adopter (new fork)**    | `docs/template-customization.md` → M0 checklist                           |
| **Engineer**              | `docs/development-plan.md` §14 → `tech/architecture.md`                   |
| **Designer**              | `design/design-system-central.md` → `design/tokens/tokens.json`           |
| **Product**               | `product/PRD.md` → `product/user-stories.md` → `product/metrics.md`       |
| **AI agent**              | `CLAUDE.md` → `docs/development-plan.md` §11 → `docs/agent-ide-matrix.md` |
| **Maintainer (template)** | `docs/compliance-checklist.md`                                            |

---

## Canonical Topic Owners

One file owns each topic. Link to it; never repeat its content elsewhere.

| Topic                                                            | Canonical file                       |
| ---------------------------------------------------------------- | ------------------------------------ |
| **Implementation ritual**                                        | `docs/development-plan.md`           |
| Architecture                                                     | `tech/architecture.md`               |
| Tech stack and dependencies                                      | `tech/tech-stack.md`                 |
| API contracts                                                    | `tech/api-spec.md`                   |
| Security program                                                 | `tech/security.md`                   |
| Performance budgets                                              | `tech/performance.md`                |
| Architecture decisions                                           | `tech/decisions/` (ADR-XXX)          |
| Naming                                                           | `NAMING_CONVENTIONS.md`              |
| **Design system (all surfaces)**                                 | `design/design-system-central.md`    |
| Design tokens                                                    | `design/tokens/tokens.json`          |
| Token naming and usage                                           | `design/tokens/README.md`            |
| Component inventory                                              | `design/component-library.md`        |
| Accessibility                                                    | `design/accessibility.md`            |
| **SEO and AEO**                                                  | `design/search-discovery.md`         |
| Typography                                                       | `design/typography.md`               |
| Color system                                                     | `design/color-palette.md`            |
| UX flows                                                         | `design/ux-flows/`                   |
| AI design workflow                                               | `design/ai-design-workflow.md`       |
| Pencil design guide                                              | `design/pencil-guide.md`             |
| Product requirements                                             | `product/PRD.md`                     |
| Roadmap                                                          | `product/roadmap.md`                 |
| User personas                                                    | `product/user-personas.md`           |
| User stories                                                     | `product/user-stories.md`            |
| Testing practices (unit, integration, E2E, regression, sharding) | `tests/README.md`                    |
| CI/CD                                                            | `.github/workflows/`                 |
| Infrastructure                                                   | `infra/`                             |
| Agent rules                                                      | `AGENTS.md`                          |
| Agent session memory                                             | `CLAUDE.md`                          |
| Known footguns                                                   | `ai/context/gotchas.md`              |
| Directory map                                                    | `ai/context/codebase-map.md`         |
| Continual learning                                               | `ai/context/continual-learning.md`   |
| Agent workflow definitions                                       | `ai/agents/`                         |
| AI prompt templates                                              | `ai/prompts/`                        |
| AI-assisted dev methodology                                      | `docs/vibe-coding-guide.md`          |
| Pre-launch checklist                                             | `docs/pre-launch-checklist.md`       |
| MCP connector cards                                              | `ai/mcp/connector-card-template.md`  |
| Product decisions                                                | `product/decisions/` (PDL-XXX)       |
| Glossary (agent/process)                                         | `docs/glossary.md`                   |
| Product glossary                                                 | `product/glossary.md`                |
| Template customization                                           | `docs/template-customization.md`     |
| Docs compliance                                                  | `docs/compliance-checklist.md`       |
| Agent IDE matrix                                                 | `docs/agent-ide-matrix.md`           |
| Incident response (stub)                                         | `docs/runbooks/incident-response.md` |

---

## For AI Agents

Load these files at session start (in order):

1. `CLAUDE.md` — project memory
2. `docs/development-plan.md` — implementation rules
3. `ai/context/codebase-map.md` — directory navigation
4. `ai/context/gotchas.md` — before modifying complex areas

Then load the relevant reference for your work area (see `AGENTS.md` § Context
Loading).

**Do not load all files at once** — load progressively to preserve context
window quality.

---

## Documentation Hygiene

- **One canonical owner per topic.** If content belongs in `tech/security.md`,
  do not repeat it in `CLAUDE.md`.
- **Link, never copy.** Reference the canonical file instead of duplicating its
  content.
- **Doc-after-code.** Update canonical files only after behavior ships and CI is
  green.
- **No implementation logs.** Use `docs/00-context/open-questions.md` for
  in-flight decisions only.
