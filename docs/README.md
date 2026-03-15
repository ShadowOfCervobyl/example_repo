# Documentation Index

> **Everything about this project, in one place.**
> Use this as your starting point — follow the numbered sections in order.

---

## 📂 Documentation Structure

| Folder | Purpose | Who Reads It |
|--------|---------|-------------|
| [`00-context/`](00-context/) | WHY we're building — vision, assumptions, open questions | Everyone |
| [`01-product/`](01-product/) | WHAT we're building — PRD, user stories, roadmap | PM, Design, Eng |
| [`02-design/`](02-design/) | How it LOOKS — design system, tokens, Figma, audits | Design, Eng |
| [`03-development/`](03-development/) | HOW we built it — architecture, naming, API | Eng |
| [`04-testing/`](04-testing/) | QUALITY — test strategy, test plans, QA | QA, Eng |
| [`05-devops/`](05-devops/) | SHIPPING — CI/CD, deployment, monitoring | DevOps, Eng |
| [`06-logs/`](06-logs/) | MEMORY — decisions, bugs, retros, insights | Everyone |
| [`07-features/`](07-features/) | PER-FEATURE — specs, tasks, designs | PM, Design, Eng |

---

## 🚀 New to the Project? Start Here

1. **Understand the vision** → [`00-context/vision.md`](00-context/vision.md)
2. **Read the PRD** → [`01-product/prd.md`](01-product/prd.md)
3. **Review the design system** → [`02-design/design-system.md`](02-design/design-system.md)
4. **Set up your environment** → [`03-development/environment.md`](03-development/environment.md)
5. **Understand the architecture** → [`03-development/architecture.md`](03-development/architecture.md)
6. **Read naming conventions** → [`../NAMING_CONVENTIONS.md`](../NAMING_CONVENTIONS.md)
7. **Read how to contribute** → [`../CONTRIBUTING.md`](../CONTRIBUTING.md)

---

## 🛠️ Starting a New Feature? Follow This Order

1. Check if a feature spec exists → [`07-features/`](07-features/)
2. If not, create one using the template → [`07-features/_template/`](07-features/_template/)
3. Check open questions → [`00-context/open-questions.md`](00-context/open-questions.md)
4. Build → log your implementation → [`06-logs/implementation.md`](06-logs/implementation.md)
5. Document architecture decisions → [`06-logs/decisions.md`](06-logs/decisions.md)

---

## 🤖 For AI Assistants (Cursor/Claude)

Load these files for full project context:
- `CLAUDE.md` (root) — stack, conventions, current task
- `NAMING_CONVENTIONS.md` (root) — all naming rules
- `03-development/architecture.md` — system structure
- `07-features/[CURRENT_FEATURE]/feature-spec.md` — current work
