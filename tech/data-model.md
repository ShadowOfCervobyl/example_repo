# Data Model — Entity Relationships

> Describes all database entities, their fields, and relationships. AI agents:
> load this before writing database queries or ORM schemas. Implemented via
> Drizzle ORM in `src/lib/db/schema.ts`.

---

## Entity Overview

```
┌──────────┐     ┌──────────────┐     ┌──────────┐
│  User    │─────│  [Resource]  │─────│  [Tag]   │
│          │ 1:N │              │ N:M │          │
└──────────┘     └──────────────┘     └──────────┘
```

---

## Entities

### User

| Column      | Type                   | Constraints              | Description       |
| ----------- | ---------------------- | ------------------------ | ----------------- |
| `id`        | `text`                 | PK, CUID2                | Unique identifier |
| `name`      | `text`                 | NOT NULL                 | Display name      |
| `email`     | `text`                 | UNIQUE NOT NULL          | Auth email        |
| `image`     | `text`                 | NULLABLE                 | Avatar URL        |
| `role`      | `enum('user','admin')` | NOT NULL, default 'user' | Access level      |
| `createdAt` | `timestamp`            | NOT NULL, default now()  |                   |
| `updatedAt` | `timestamp`            | NOT NULL, auto-update    |                   |

### Account (Auth.js OAuth accounts)

| Column              | Type      | Constraints          |
| ------------------- | --------- | -------------------- |
| `id`                | `text`    | PK                   |
| `userId`            | `text`    | FK → User.id         |
| `provider`          | `text`    | google, github, etc. |
| `providerAccountId` | `text`    |                      |
| `access_token`      | `text`    | NULLABLE             |
| `refresh_token`     | `text`    | NULLABLE             |
| `expires_at`        | `integer` | NULLABLE             |

### Session (Auth.js sessions)

| Column         | Type        | Constraints  |
| -------------- | ----------- | ------------ |
| `id`           | `text`      | PK           |
| `sessionToken` | `text`      | UNIQUE       |
| `userId`       | `text`      | FK → User.id |
| `expires`      | `timestamp` | NOT NULL     |

---

## Drizzle Schema Conventions

```typescript
// src/lib/db/schema.ts
import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";

const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  image: text("image"),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .$onUpdate(() => new Date()),
});
```

---

## Naming Conventions (Database)

- Tables: `snake_case`, plural (`users`, `projects`, `api_keys`)
- Columns: `snake_case`
- Enums: `snake_case` with descriptive name (`user_role`, `project_status`)
- Foreign keys: `[referenced_table_singular]_id` (e.g., `user_id`)
- Indexes: `[table]_[column(s)]_idx`
- Unique constraints: `[table]_[column]_unique`

---

## Migration Strategy

```bash
# Generate migration from schema changes
npm run db:generate

# Apply migration
npm run db:migrate

# View current state (Drizzle Studio)
npm run db:studio
```

Migrations live in `drizzle/migrations/`. Always commit migrations with the
schema change that triggered them in the same PR.
