---
name: deslop
description: Strip generic machine-written patterns from code, copy and docs before review (filler, hedging, empty intensifiers, stock phrases, needless summaries, comments that restate code, defensive code with no caller, speculative abstraction, inconsistent terms). Use after the tests pass and before independent-review, or when asked to deslop, tighten or clean up AI-written code or prose.
license: MIT
---

# Deslop

Models write in patterns that add length and no meaning: padding in prose,
comments that repeat the code, guards and layers that nothing needs. This skill
is one pass over a finished change that removes them. It changes wording and
structure, never behaviour. Item 5 of `docs/definition-of-done.md` asks for it
on the code, the copy and the docs of every change; the code also follows
`ponytail`.

## When

- In the change loop, after `npm run verify` passes and before
  `independent-review` (`docs/workflow.md`, Change loop, step 6), so the
  reviewer spends attention on substance.
- When someone asks to deslop, tighten or clean up text or code.

Work on the change, not the whole repository: the lines it adds or edits.

```bash
git fetch origin
git diff --merge-base origin/staging  # branch commits and uncommitted edits
```

## Prose: docs, comments, commit bodies, plans, reports

- **Filler.** "It is important to note that", "in order to", "basically",
  "actually". Cut it; the sentence works without it.
- **Hedging.** "Might potentially", "could possibly help", "should generally
  work". State what you know. If you do not know, say what is unknown and how to
  find out.
- **Empty intensifiers.** "Very", "really", "extremely", "robust",
  "comprehensive". Cut the word, or give the fact: a number, a name, a limit.
- **Stock phrases.** "Plays a key role", "a wide range of", "leverage",
  "utilize". Use the plain word ("use", "many") or make the concrete claim.
- **Needless summaries.** "In summary", "Overall", a paragraph that announces
  the next section, an ending that repeats the list. Delete it; start with the
  point and stop when it is made.
- **Inconsistent terms.** "User", "customer" and "member" for one thing; "plan",
  "spec" and "design doc" for one file. One term per concept, as
  `docs/glossary.md` lists it.
- **Restated rules.** A rule copied from `AGENTS.md` or a doc. Link the doc that
  owns it instead.

## Code

- **Comments that restate code.** `// add one to the count` above `count += 1`;
  a doc comment that repeats the signature. Delete them; keep comments that say
  why (`docs/coding-standards.md`, Comments and leftovers).
- **Defensive code with no caller.** A `null` check the types rule out, a
  `try`/`catch` around code that cannot throw, an option no caller passes.
  Search for the callers; if none reaches the branch, delete it. Validation
  belongs at trust boundaries (`tech/security.md`, Trust boundaries).
- **Speculative abstraction.** An interface with one implementation; a factory,
  wrapper or config object for one call site. Inline it, and extract it when a
  second real use exists.
- **Leftovers.** Debug logging, commented-out code, a `TODO` stub, an unused
  export. Delete them (`docs/guardrails.md`, No placeholders in code);
  `npm run deadcode` lists unused exports.
- **Inconsistent names.** `fetchUser`, `getUser` and `loadUser` for one
  operation. One name per concept, as the Project terms in `docs/glossary.md`
  give it; the form of a name follows `docs/naming.md`.

## Copy

Interface copy lives in `src/content/strings.ts` and follows
`product/voice-and-tone.md`: its copy rules and its banned phrases. The check
(`npm run check:ui`) catches only the banned phrases, so read each changed
string against the copy rules too. When a string needs more than a cut, rewrite
it with the `ux-writing` skill.

## Not slop

- A caveat that is true: a known limit, a failure mode, a version that matters.
- A comment that says why: a workaround, the bug it avoids, a constraint the
  code cannot show.
- Validation at a trust boundary, and error handling that acts on the error.
- An abstraction with two real uses today.
- The opening lines of a doc that say what it covers, so a reader can skip it.

## Steps

1. Get the diff (above) and read it hunk by hunk against Prose, Code and Copy.
2. Cut or rewrite each hit. Before you delete a guard or a layer, search for its
   callers (`rg -n "<name>" src`) to confirm that nothing reaches it.
3. Leave behaviour alone. If a fix would change what a caller or a user sees, it
   is not slop: make it a separate change, test first.
4. Run `npm run verify`. The tests stay green and `check:ui` stays clean.
5. Commit the clean-up with the change it cleans, or as its own `refactor` or
   `docs` commit.
6. For item 5 of the definition of done, report what the pass removed, one line
   per kind.

## Example: code

Before:

```ts
// Interface for checking due dates
interface DueDateChecker {
  isOverdue(dueDate: Date, today: Date): boolean;
}

// Default implementation of DueDateChecker
class DefaultDueDateChecker implements DueDateChecker {
  isOverdue(dueDate: Date, today: Date): boolean {
    // Make sure both dates exist
    if (!dueDate || !today) {
      return false;
    }
    // Return true when the due date is before today
    return dueDate.getTime() < today.getTime();
  }
}

export const isOverdue = (dueDate: Date, today: Date): boolean =>
  new DefaultDueDateChecker().isOverdue(dueDate, today);
```

After:

```ts
export function isOverdue(dueDate: Date, today: Date): boolean {
  return dueDate.getTime() < today.getTime();
}
```

Removed: an interface and a class with one use, a guard against values the types
rule out (no caller passes one), and comments that repeat the code.

## Example: prose

Before:

> It is important to note that the export feature is a robust and comprehensive
> solution that plays a key role in helping users manage their data. In order to
> export, users can basically choose a format, and the system will then generate
> the file for them. Overall, this feature might potentially improve the
> experience for a wide range of users.

After:

> Export saves the current table as a CSV or XLSX file. Choose the format, then
> select **Download**.

Removed: filler, intensifiers, stock phrases, hedging and a closing summary.
What is left says what the feature does and how to use it.
