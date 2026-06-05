## Pull Request

### Summary

> Brief description of what this PR does and why. Link to the relevant user
> story if applicable.

**Type:**

- [ ] Feature (new functionality)
- [ ] Bug fix
- [ ] Refactor (no behavior change)
- [ ] Documentation
- [ ] Tests
- [ ] Chore / Config

**Related:** [US-XXX](../product/user-stories.md) |
[ADR-XXX](../tech/decisions/) | Issue #

---

### Changes

> What was changed? Why was this approach chosen over alternatives?

-
- ***

### Testing

> How was this tested? What scenarios were covered?

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated (if applicable — API routes, server
      actions, DB)
- [ ] E2E / regression tests added/updated (if applicable — critical user flows)
- [ ] Accessibility tests pass (`npm run test:a11y`)
- [ ] Manual testing in dev environment
- [ ] Tested on mobile viewport

---

### AI-Generated Code Checklist

> Complete this if any code was generated or significantly assisted by AI.

- [ ] No hardcoded secrets or sensitive values in generated code
- [ ] TypeScript types are explicit (no `any`)
- [ ] Accessibility: ARIA labels, keyboard navigation, focus management
- [ ] Design tokens used (no hex colors or hard-coded spacing)
- [ ] No new npm packages added without approval
- [ ] Security: input validation, auth guards present where needed
- [ ] `npm run typecheck && npm run lint && npm run test` all pass

---

### Screenshots / Demo

> Include screenshots for UI changes. For significant flows, include a screen
> recording.

| Before | After |
| ------ | ----- |
| —      | —     |

---

### Reviewer Notes

> Anything specific you want reviewers to focus on?

---

### Documentation

- [ ] Canonical docs updated for any changed contract, API, or architecture
- [ ] No duplicate content added (link to canonical file instead)
- [ ] `CLAUDE.md` updated if new conventions introduced

### Copy and UX

- [ ] User-facing strings reviewed (tone, clarity, error states)
- [ ] Empty/loading/error states handled for UI changes

### SEO / AEO (publish-facing only)

- [ ] `design/search-discovery.md` checklist satisfied
- [ ] Metadata, headings, and internal links updated if routes changed

### Product impact

- [ ] Linked user story / metrics event if behavior is user-visible
- [ ] `product/metrics.md` event names unchanged or updated in same PR

### Observability (if applicable)

- [ ] New errors/events documented; no PII in analytics properties

### Post-Merge Tasks

- [ ] Update `ai/context/codebase-map.md` if directory structure changed
- [ ] Notify team of any breaking changes
