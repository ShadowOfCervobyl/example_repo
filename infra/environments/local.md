# Local Development Environment

## Prerequisites

| Tool       | Version | Install                                                                            |
| ---------- | ------- | ---------------------------------------------------------------------------------- |
| Node.js    | 20+     | [nodejs.org](https://nodejs.org) or `nvm install 20`                               |
| npm        | 10+     | Ships with Node.js                                                                 |
| PostgreSQL | 16      | `brew install postgresql@16` or [https://neon.tech](https://neon.tech) (free tier) |
| Git        | Latest  | Pre-installed on macOS                                                             |

## Quick Setup

```bash
# One-command setup (Node check + env creation + type check)
bash scripts/setup.sh
```

## Manual Setup

```bash
# 1. Install dependencies
npm ci

# 2. Copy environment variables
cp .env.example .env.local

# 3. Fill in .env.local — at minimum:
#    DATABASE_URL=postgresql://...
#    NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
#    NEXTAUTH_URL=http://localhost:3000

# 4. Run database migrations
npm run db:migrate

# 5. (Optional) Seed database with test data
npm run db:seed

# 6. Start dev server
npm run dev
```

## Useful Local Commands

```bash
npm run dev           # Start Next.js dev server (localhost:3000)
npm run db:studio     # Open Drizzle Studio (DB GUI)
npm run test:watch    # Vitest in watch mode
npm run check-all     # format + lint + typecheck + test
```

## Pencil.dev in Local Dev

Install the Pencil.dev extension in Cursor, then open any `.pen` file in
`design/pencil/` to view and edit designs in-IDE.
