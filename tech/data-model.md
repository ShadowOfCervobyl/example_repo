# Data model

The entities the app stores, the module that owns each, their fields,
relationships, access rules and personal data. Phase 1 fills this in when it
chooses the database and ORM (`tech/tech-stack.md`); after that, update it in
the change that changes the schema. A schema change needs the user's approval
(`AGENTS.md`).

## Entities

One row per entity, starting from the core entities in `product/prd.md`. Each
entity belongs to one module (`tech/architecture.md`); other modules read or
change it only through that module's public API.

| Entity   | Module   | Purpose      | Personal data             |
| -------- | -------- | ------------ | ------------------------- |
| `<name>` | `<name>` | `<one line>` | `<none, or which fields>` |

## Fields

One table per entity. Name tables and columns as `docs/naming.md` says. Rules
are the constraints the database enforces: required, unique, default, range.

### `<entity>`

| Field     | Type     | Rules       | Meaning              |
| --------- | -------- | ----------- | -------------------- |
| `id`      | `<type>` | primary key | `<how ids are made>` |
| `<field>` | `<type>` | `<rules>`   | `<what it holds>`    |

## Relationships

An N:M relationship gets a join table. Say what happens to the children when a
parent is deleted; restrict is the default.

| From       | To         | Kind                | On delete                         |
| ---------- | ---------- | ------------------- | --------------------------------- |
| `<entity>` | `<entity>` | `<1:1, 1:N or N:M>` | `<restrict, cascade or set null>` |

## Access

Who may read and change each entity. Every rule here has the two-user
integration test from `tech/security.md`.

| Entity     | Read                        | Change  |
| ---------- | --------------------------- | ------- |
| `<entity>` | `<owner, members or admin>` | `<who>` |

## Personal data

- Store only the personal data a feature in `product/prd.md` needs; list each
  such field in the Entities table.
- Say how long each kind is kept and how a user deletes their account and data.
- Never log these fields (`tech/security.md`).

## Migrations

- The ORM's migration commands become npm scripts in `package.json` when phase 1
  chooses it.
- A schema change and its migration go in the same commit.
- Never edit a migration that has run on staging or production; add a new one.
- While old code still runs against the database, change in two releases: first
  add the new column or table and copy the data, then remove the old one.
- Migrations run on staging before production (`infra/README.md`).
