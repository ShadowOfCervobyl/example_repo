# Design Brief

**Product:** [Product Name] **Version:** v1.0 **Date:** [YYYY-MM-DD]

> This brief is the authoritative reference for visual direction and brand
> personality. AI assistants (v0, Figma AI, Cursor) should be pointed at this
> document for any design work.

---

## 1. Brand Personality

### Core Adjectives

Pick 3–5 adjectives that describe how the brand should _feel_:

| Adjective           | What it means in our context                               |
| ------------------- | ---------------------------------------------------------- |
| [e.g., Precise]     | [Clean, grid-based layouts. No decorative clutter.]        |
| [e.g., Warm]        | [Human photography, friendly copy, rounded corners]        |
| [e.g., Fast]        | [Snappy animations, instant feedback, low visual weight]   |
| [e.g., Trustworthy] | [Consistent spacing, professional typography, no gimmicks] |

### Brand Voice

**Tone:** [e.g., "Confident but not arrogant. Direct but not cold. Like advice
from a smart friend."]

**Writing style:** [e.g., Short sentences. Active voice. No jargon. Specific
over vague.]

**What we sound like:** [Examples: Linear, Stripe, Figma] **What we don't sound
like:** [Examples: overly corporate, overly casual/meme-y]

---

## 2. Visual Direction

### Aesthetic

[2–3 sentences describing the intended visual style. Be specific enough that an
AI design tool can interpret it.]

Example: _"Minimal and functional with moments of delight. Dark mode as the
primary experience. High-contrast typography. Subtle gradients only at key focal
points. Motion is purposeful and fast — never decorative."_

### Mood Board References

| Reference        | URL   | What to borrow                             |
| ---------------- | ----- | ------------------------------------------ |
| [App/brand name] | [URL] | [Specific element — layout, color, motion] |
| [App/brand name] | [URL] | [What to borrow]                           |
| [App/brand name] | [URL] | [What to borrow]                           |

---

## 3. Color Direction

_Full color palette in `design/color-palette.md`. This section captures the
intent._

**Primary brand color feeling:** [e.g., "Electric indigo — modern, tech-forward,
memorable"] **Dark mode:** Primary experience **Light mode:** Secondary, still
supported

---

## 4. Typography Direction

_Full type system in `design/typography.md`_

**Primary font:** [Font name] — [Why: e.g., "Geometric sans-serif, excellent
legibility at small sizes"] **Mono font:** [Font name] — [Why: "Used for code,
numbers, data"]

---

## 5. Motion & Animation Principles

1. **Fast:** Default transitions ≤ 200ms
2. **Purposeful:** Motion communicates state change, not decoration
3. **Respectful:** All animations wrapped in `prefers-reduced-motion` media
   query
4. **Natural:** Use ease-out for exits, ease-in-out for persistent elements

---

## 6. Imagery & Illustration

**Photography style:** [e.g., "Real people, candid settings. No stock-photo
poses."] **Illustration style:** [e.g., "Line-based, minimal. Accent color fills
only."] OR [None — we don't use illustration] **Icons:** [e.g., Lucide React] —
1.5px stroke, consistent optical size

---

## 7. AI Design Prompting Templates

Use these when prompting v0, Figma AI, Midjourney, or similar:

### Component Generation Prompt

```
Design a [component type] for a [product type] app.
Style: [paste adjectives from Brand Personality above]
Color: primary is [primary color], background is [background color]
Typography: [font name], clean, high contrast
Accessibility: WCAG 2.2 AA, keyboard navigable
Constraints: no gradients except [specify], rounded corners [X]px
```

### UI Screen Prompt

```
Design a [screen name] screen for a [product description].
Visual style: minimal, [dark/light] mode primary, [adjectives]
Key elements: [list main UI elements needed]
Inspired by: [reference brands from mood board]
Avoid: [any patterns to exclude]
```
