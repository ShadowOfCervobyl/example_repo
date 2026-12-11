# User flow: core task

> Template example: replace it in phase 1 with a flow for a critical journey in
> `product/prd.md`. What a flow file holds:
> [ux-guidelines.md](../ux-guidelines.md#flows).

- Persona and job: `<persona>`, `<job to be done>`
- Entry point: the dashboard, after sign-in. Outcome: a saved item.
- Success event: `item_created` (`product/metrics.md`)
- Smoke spec: `tests/e2e/<journey>.spec.ts`

## Flow overview

```
Dashboard (home)
    │
    ├─── View existing items → Detail view → Edit / Delete
    │
    ├─── Create new item
    │       └── Fill form → Validate → Save
    │
    └─── Settings / Account
```

## Key screens

| Screen      | Route               | Role   | Description                           |
| ----------- | ------------------- | ------ | ------------------------------------- |
| Dashboard   | `/dashboard`        | Hub    | Overview, recent items, quick actions |
| Detail view | `/<item-type>/<id>` | Read   | Full item detail, action menu         |
| Create/Edit | `/<item-type>/new`  | Write  | Form with validation                  |
| Settings    | `/settings`         | Config | Account, preferences, notifications   |

## States: create item

```
Idle
  │
  ▼
Filling form (draft saved locally)
  │
  ├─── Validation fails → error next to each field, input kept
  │
  └─── Submit
         │
         ├─── Loading → Success → Redirect to detail
         │
         └─── Server error → error message → Retry (form kept)
```

## Empty states

| Screen                    | Headline                                         | Action            |
| ------------------------- | ------------------------------------------------ | ----------------- |
| Dashboard (no items)      | "You're all set up. Create your first `<item>`." | "Create `<item>`" |
| Search (no results)       | "No results for `<query>`"                       | "Clear search"    |
| Filtered view (0 results) | "No `<items>` match these filters"               | "Clear filters"   |

## Permissions

| Action        | Who can do it                                   |
| ------------- | ----------------------------------------------- |
| View items    | Self only (or as configured)                    |
| Create item   | Signed-in users                                 |
| Delete item   | Owner only                                      |
| Admin actions | `role === 'admin'` only, enforced on the server |
