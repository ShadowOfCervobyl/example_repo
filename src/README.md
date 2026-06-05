# src/ — Source Code

The `src/` directory contains all application source code, organized by feature
and concern.

## Structure

```
src/
├── app/              ← Next.js App Router (pages, layouts, metadata)
│   ├── (auth)/       ← Route group: auth pages (no main layout)
│   ├── (app)/        ← Route group: main app (with sidebar/nav)
│   ├── api/          ← API route handlers
│   ├── layout.tsx    ← Root layout (fonts, providers)
│   └── page.tsx      ← Home route
│
├── components/       ← Reusable UI components (see design/component-library.md)
│   ├── ui/           ← Atomic primitives (Button, Input, Badge...)
│   └── [feature]/    ← Feature-grouped components
│
├── lib/              ← Pure utilities — no React, no side effects
│   ├── api.ts        ← API client / fetch helpers
│   └── validations/  ← Zod schemas
│
├── hooks/            ← Custom React hooks
│   └── use-*.ts      ← Always prefix with use-
│
├── styles/           ← Global CSS and design token variables
│   └── globals.css   ← Token custom properties + base reset
│
├── types/            ← Shared TypeScript types (no barrel index.ts)
│   └── shared.types.ts
│
└── config/           ← App-level constants and feature flags
    └── app.config.ts
```

## Key Rules (from `.cursor/rules/project.mdc`)

- **Server Components by default** — add `'use client'` only when state/effects
  needed
- **No barrel files** (`index.ts` re-exports) — import directly from source
  (e.g. `@/types/shared.types`)
- **Named exports for components** — App Router `layout.tsx` / `page.tsx` use
  default exports per Next.js convention
- **Co-locate tests** — `ComponentName.test.tsx` next to `ComponentName.tsx`
- **No hard-coded colors** — use `var(--token-color-*)` in styles
