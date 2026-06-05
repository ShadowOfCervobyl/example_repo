# Component Library — Inventory & Status

> Single source of truth for all UI components. Update this when: adding a new
> component, changing its API, or shipping it. AI agents: reference this before
> creating new components (avoid duplication).

**Template status:** **Approved** — inventory structure. **Installed** —
components built at **M-D2** (shadcn) and feature milestones. Placeholder rows
are examples.

---

## Status Legend

| Badge         | Meaning                              |
| ------------- | ------------------------------------ |
| 🔵 Draft      | Design only — not built yet          |
| 🟡 Beta       | Built, but API may change            |
| 🟢 Stable     | Production-ready, API frozen         |
| ⚫ Deprecated | Do not use — use replacement instead |

---

## Atoms

| Component   | Status   | Figma | Storybook | Notes                                            |
| ----------- | -------- | ----- | --------- | ------------------------------------------------ |
| `Button`    | 🟡 Beta  | —     | —         | Variants: primary, secondary, ghost, destructive |
| `Input`     | 🟡 Beta  | —     | —         | Types: text, email, password, number             |
| `Badge`     | 🟡 Beta  | —     | —         | Variants: default, success, warning, error, info |
| `Avatar`    | 🔵 Draft | —     | —         | Image + fallback initials                        |
| `Icon`      | 🟡 Beta  | —     | —         | Lucide icons wrapper                             |
| `Skeleton`  | 🔵 Draft | —     | —         | Loading placeholder                              |
| `Separator` | 🔵 Draft | —     | —         | Horizontal / vertical divider                    |
| `Label`     | 🔵 Draft | —     | —         | Form field label                                 |
| `Checkbox`  | 🔵 Draft | —     | —         |                                                  |
| `Switch`    | 🔵 Draft | —     | —         |                                                  |

---

## Molecules

| Component    | Status   | Figma | Storybook | Notes                                          |
| ------------ | -------- | ----- | --------- | ---------------------------------------------- |
| `FormField`  | 🔵 Draft | —     | —         | Label + Input + error message                  |
| `SearchBar`  | 🔵 Draft | —     | —         | Input + search icon + clear button             |
| `UserCard`   | 🔵 Draft | —     | —         | Avatar + name + role                           |
| `Toast`      | 🔵 Draft | —     | —         | Toaster with positions                         |
| `Alert`      | 🔵 Draft | —     | —         | Status variants: success, warning, error, info |
| `Dropdown`   | 🔵 Draft | —     | —         | Trigger + popover menu                         |
| `Pagination` | 🔵 Draft | —     | —         | Prev/next + page numbers                       |
| `Breadcrumb` | 🔵 Draft | —     | —         |                                                |

---

## Organisms

| Component        | Status   | Figma | Storybook | Notes                             |
| ---------------- | -------- | ----- | --------- | --------------------------------- |
| `NavigationBar`  | 🔵 Draft | —     | —         | Top nav with mobile menu          |
| `Sidebar`        | 🔵 Draft | —     | —         | Collapsible sidebar nav           |
| `DataTable`      | 🔵 Draft | —     | —         | Sortable, filterable table        |
| `Modal`          | 🔵 Draft | —     | —         | Focus trap + accessible dialog    |
| `CommandPalette` | 🔵 Draft | —     | —         | ⌘K search interface               |
| `EmptyState`     | 🔵 Draft | —     | —         | Illustration + CTA for empty data |

---

## Adding a New Component

1. Check this file — does a similar component exist?
2. Create in `src/components/[feature]/ComponentName.tsx`
3. Follow conventions in `design/design-system-central.md`
4. Add status 🔵 Draft here
5. Follow vibe design workflow in `design/ai-design-workflow.md`
6. Update status when shipped
