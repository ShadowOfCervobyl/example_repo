# Unit Tests

Unit tests live **co-located** with source files whenever possible:

```
src/components/user/UserCard.tsx
src/components/user/UserCard.test.tsx   ← preferred
```

Tests for `src/lib/` utilities that don't belong to a component live here:

```
tests/unit/lib/formatDate.test.ts
tests/unit/lib/parseQuery.test.ts
```

**See `tests/README.md` for full conventions and tooling guide.**
