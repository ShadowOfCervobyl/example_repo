# User Flow: Core App Workflow

> The primary workflow users perform once onboarded — the "happy path" of daily use.
> Design: `design/pencil/screens/dashboard.pen` (Pencil.dev)

---

## Flow Overview

```
Dashboard (home)
    │
    ├─── View existing items → Detail view → Edit / Delete
    │
    ├─── Create new item
    │       ├── Fill form → Validate → Save
    │       └── AI assist → Review → Save
    │
    └─── Settings / Account
```

---

## Key Screens

| Screen | Route | Role | Description |
|--------|-------|------|-------------|
| Dashboard | `/dashboard` | Hub | Overview, recent items, quick actions |
| Detail View | `/[item-type]/[id]` | Read | Full item detail, action menu |
| Create/Edit | `/[item-type]/new` | Write | Form with validation and AI assist |
| Settings | `/settings` | Config | Account, preferences, notifications |

---

## State Machine: Create Item

```
Idle
  │
  ▼
Filling form (Draft saved locally)
  │
  ├─── Validation fails → Error state (inline, not blocking)
  │
  └─── Submit
         │
         ├─── Loading → Success → Redirect to detail
         │
         └─── Server error → Error toast → Retry button (form preserved)
```

---

## Empty States

| Screen | Headline | CTA |
|--------|----------|-----|
| Dashboard (no items) | "You're all set up — create your first [item]" | "Create [item]" |
| Search (no results) | "No results for '[query]'" | "Clear search" |
| Filtered view (0 results) | "No [items] match these filters" | "Clear filters" |

---

## Permissions & Auth Gates

| Action | Who can do it |
|--------|--------------|
| View items | Self only (or as configured) |
| Create item | Authenticated users |
| Delete item | Owner only |
| Admin actions | `role === 'admin'` only — enforced server-side |
