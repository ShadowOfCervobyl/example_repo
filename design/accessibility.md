# Accessibility Standards — WCAG 2.2 AA

> Non-negotiable. Every component and page must meet these standards before
> shipping. AI agents: load this file when generating any UI component.

---

## Standard

**Target:** WCAG 2.2 Level AA **Testing:** axe-core automated + manual
keyboard + screen reader (VoiceOver/NVDA)

---

## Checklist by Category

### 1. Color & Contrast

- [ ] Normal text (< 18pt): contrast ratio ≥ **4.5:1**
- [ ] Large text (≥ 18pt, or 14pt bold): contrast ratio ≥ **3:1**
- [ ] UI components & graphic elements: contrast ratio ≥ **3:1**
- [ ] Color is **not the only** means of conveying information
- [ ] All semantic colors also use icons, text labels, or patterns

### 2. Keyboard Navigation

- [ ] All interactive elements reachable via Tab key
- [ ] Logical tab order matches visual reading order
- [ ] Custom focus styles visible (see `globals.css` `:focus-visible`)
- [ ] No keyboard traps (except modal focus traps — which are intentional)
- [ ] Skip-to-main-content link at top of every page

### 3. Screen Reader Support

- [ ] All images have meaningful `alt` text (decorative images use `alt=""`)
- [ ] All `<button>` elements have accessible text (visible or `aria-label`)
- [ ] All form inputs have associated `<label>` elements
- [ ] Icons without visible text have `aria-label` or adjacent screen-reader
      text
- [ ] Dynamic content changes announced via `aria-live` regions

### 4. Interactive Components

#### Buttons

```tsx
// ✅ Icon-only button
<button aria-label="Close dialog">
  <XIcon aria-hidden="true" />
</button>

// ✅ Button with visible text
<button>Save changes</button>
```

#### Forms

```tsx
// ✅ Always associate label with input
<label htmlFor="email">Email address</label>
<input id="email" type="email" aria-describedby="email-error" />
<p id="email-error" role="alert">{error}</p>
```

#### Dialogs / Modals

- [ ] `role="dialog"` with `aria-modal="true"`
- [ ] Focus trapped inside when open
- [ ] Closes on Escape key
- [ ] Focus returns to trigger element on close
- [ ] `aria-labelledby` pointing to dialog title

#### Navigation

- [ ] `<nav>` with `aria-label` when multiple navs exist
- [ ] Current page indicated with `aria-current="page"`

### 5. Motion & Animation

- [ ] All animations wrapped in `prefers-reduced-motion` media query
- [ ] No content flashes more than 3 times per second
- [ ] Users can pause, stop, or hide auto-playing content

### 6. Responsive & Zoom

- [ ] Layout works at 320px viewport width (minimum)
- [ ] No horizontal scrolling at 400% zoom
- [ ] Touch targets minimum 44×44px
- [ ] Text spacing can be increased without content loss

---

## Automated Testing

```bash
# Run accessibility tests
npm run test:a11y

# In Playwright tests, check a11y automatically:
import { checkA11y } from 'axe-playwright';
await checkA11y(page);
```

### axe-core Custom Rules (configure in `tests/accessibility/`)

```ts
const a11yConfig = {
  runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
  rules: {
    "color-contrast": { enabled: true },
    "keyboard-navigation": { enabled: true },
  },
};
```

---

## Manual Testing Protocol

Test every new component with:

1. **Keyboard only** — can you complete all interactions using
   Tab/Enter/Space/Arrow keys?
2. **VoiceOver (Mac)** — does the screen reader announce the content correctly?
3. **200% zoom** — does the layout hold?
4. **High contrast mode** (Windows) — are elements still distinguishable?

---

## Resources

- [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Accessible Color Contrast Checker](https://webaim.org/resources/contrastchecker/)
