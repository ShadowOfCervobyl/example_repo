# Voice and tone

How the product writes. The voice stays the same everywhere; the tone shifts
with the situation. It covers every word a user sees: the interface, admin
screens, emails, notifications, the store listing and marketing pages. Interface
copy lives in `src/content/strings.ts`, and `npm run check:ui` fails when a
banned phrase from the last section appears there. The personality comes from
[brand.md](brand.md) and the messages from [positioning.md](positioning.md). The
`ux-writing` skill applies these rules when drafting copy.

## Voice

Three to five traits taken from the brand personality, each with how it shows in
writing and how it goes wrong. Name a product or two whose writing the user
admires, and the style to avoid (too formal, too casual, too cute).

TODO(phase-0): the voice traits, and the products to learn from.

| Trait     | We write                 | We don't write           |
| --------- | ------------------------ | ------------------------ |
| `<trait>` | `<example of the trait>` | `<the trait gone wrong>` |

## Tone by situation

How the voice adapts to the user's state. One example line for each situation
the product has; delete the rows it does not have.

TODO(phase-0): the tone and an example line for each situation.

| Situation             | Tone     | Example     |
| --------------------- | -------- | ----------- |
| First run             | `<tone>` | `<example>` |
| Success               | `<tone>` | `<example>` |
| Error                 | `<tone>` | `<example>` |
| Empty state           | `<tone>` | `<example>` |
| Destructive action    | `<tone>` | `<example>` |
| Notification or email | `<tone>` | `<example>` |
| Marketing page        | `<tone>` | `<example>` |

## Copy rules

These hold unless the project's own rules at the end of this section say
otherwise.

- Plain words, short sentences, active voice. Address the user as "you".
- Sentence case for headings, buttons, labels and menu items.
- Buttons say what happens, as a verb and an object: "Send invoice", "Save
  changes". Never "OK" or "Submit".
- Errors say what happened and what to do next, without blame: "That email is
  already registered. Sign in instead?" Never show raw errors, error codes or
  stack traces.
- Empty states say what will appear and how to add the first item: "No invoices
  yet. Create your first one."
- Confirmations of destructive actions name what is lost and whether it can be
  undone: "Delete 'Q3 report'? This can't be undone." The button repeats the
  verb: "Delete report".
- Loading and progress messages name the work: "Saving changes…".
- Tooltips are one sentence with no full stop.
- Links say where they go.
- One term per concept, as listed in `docs/glossary.md`, in the interface,
  emails and docs alike.
- Write the copy for every state of a screen (default, loading, empty, error,
  success) before building it. No placeholder text ships.
- Copy drafted by a model is a draft: check it against these rules and the
  banned phrases before it ships.

TODO(phase-0): the project's own rules (spelling variant, number and date
formats, contractions, emoji), or "none to add".

## Banned phrases

Empty, generic or hype phrases the product must not use. Each phrase matches
regardless of case at the start of a word, so `seamless` also catches
"seamlessly". Each group says what to write instead. Every top-level bullet in
this section is a banned phrase, so add the project's own as bullets, one phrase
in backticks each, and keep notes out of bullets.

TODO(phase-0): add phrases the brand must avoid, such as words competitors
overuse or words that clash with the personality in [brand.md](brand.md), or
write "none to add".

### Hype

Instead: the concrete benefit, with a number when there is one.

- `revolutionary`
- `revolutionize`
- `revolutionise`
- `game-changing`
- `game-changer`
- `game changer`
- `cutting-edge`
- `cutting edge`
- `state-of-the-art`
- `state of the art`
- `best-in-class`
- `world-class`
- `industry-leading`
- `next-gen`
- `next-level`
- `innovative`
- `unparalleled`
- `powerful`
- `intuitive`
- `blazing`
- `lightning-fast`
- `lightning fast`
- `supercharge`
- `unleash`
- `empower`
- `harness the power`
- `unlock the power`
- `seamless`
- `effortless`
- `frictionless`
- `hassle-free`
- `delightful`
- `magical`
- `AI-powered`
- `one-stop shop`
- `synergy`
- `streamline`
- `elevate your`
- `transform your`

### Filler

Instead: cut the phrase; the sentence usually works without it.

- `simply`
- `obviously`
- `please note`
- `worth noting`
- `look no further`
- `whether you're`
- `fast-paced world`
- `dive into`
- `deep dive`
- `delve`
- `stay tuned`
- `we're excited`
- `thrilled to`

### Vague errors and prompts

Instead: what happened and what to do next, or the action itself, as the copy
rules above describe.

- `something went wrong`
- `an error occurred`
- `an error has occurred`
- `unknown error`
- `invalid input`
- `oops`
- `whoops`
- `are you sure`
- `click here`
- `lorem ipsum`
