# Guardrails

What needs the user's approval, when to stop and ask, what to do with a test
that seems wrong, and what to do when blocked. The hard limits, the things an
agent never does, are in `AGENTS.md` (MUST NOT); this file does not repeat them.

## Ask before you change

Ask the user, and wait for a yes, before a change to any of these:

1. Database schema or migrations (`tech/data-model.md`).
2. Auth, session or middleware logic (`tech/security.md`).
3. Dependencies: a new npm package or a major upgrade (registry check below).
4. CI/CD workflows in `.github/workflows/`.
5. Environment variable names, or `.env.example`.
6. An external API contract: an endpoint or server action that something outside
   the app calls (`tech/api-spec.md`).
7. Quality gates: coverage thresholds, lint rules, the checks and the git hooks
   that run them. What is never allowed is in `AGENTS.md` (MUST NOT); any other
   change to them needs a yes.
8. Pricing, billing or payments.
9. Business logic, calculations or access control: who can see or do what.
10. Deleting files (components, API routes, types, migrations) or config
    (`package.json`, the schema). Hygiene includes removing your own disposable
    scratch files. Preserve pre-existing or shared files.

An approved plan that names the change counts as the yes; anything beyond the
plan needs a new one. Record the answer in the plan file.

## Check the registry before you add a package

An agent can suggest a package that does not exist, or a name one letter away
from a real one, and someone may have published malware under that name. So
never install a name you have not checked:

1. Run `npm view <package> name version repository.url time.modified`. An `E404`
   means the package does not exist.
2. Compare the name with the project's own docs, and look at the result: a
   linked source repository and recent releases. A look-alike name, a brand-new
   package or no repository is a reason to stop.
3. Ask the user: the problem, why the platform and the installed packages do not
   solve it, the package and what it adds to the install, and the alternatives.
4. After the yes, follow "Adding a package" in `tech/tech-stack.md`.

## Stop and ask

Stop and ask the user, with numbered questions and a recommended answer for each
(`docs/workflow.md`), when:

- You find a security vulnerability, even outside the task. Report it; fixing it
  comes first once the user agrees.
- The change would break another module or a public contract. Say what breaks
  and the options.
- An existing test fails and the cause is unclear.
- The work has grown to about three times what the plan or the one sentence
  said.
- Several approaches work and the choice has long-term effects: the data shape,
  a public API, a new dependency.
- A test you believe is wrong stands in the way (next section).

## When a test seems wrong

A failing test is evidence until the user decides otherwise. Agents have been
seen deleting tests to make them pass
(`docs/research/agentic-repo-practices.md`, Tests with agents), so the rule in
`AGENTS.md` is strict.

1. Stop, as `AGENTS.md` (MUST NOT) says, and do not bend the code to fit a test
   you think is wrong. `npm run check:tests` reports skip and focus markers,
   deleted test files and lowered coverage thresholds anyway. It compares whole
   test files: a case removed or weakened inside a file is caught in review
   (`docs/definition-of-done.md`, item 10), which gets the diff.
2. Collect the evidence: the test, its failure message, the requirement it
   checks (story, acceptance criterion or plan) and why you think it is wrong.
3. Ask the user, with your recommendation: change the test, the code or the
   requirement.
4. Log it in `docs/memory/progress.md`: the test, the question, the answer.
5. If the user agrees the test is wrong, change it in its own commit
   (`test(<scope>): <summary>`) whose body says why and who agreed.

## When you are blocked

A failing check, a denied permission, missing access or an open question can
block the work. Never work around the block: besides what `AGENTS.md` (MUST NOT)
forbids, use no other tool, script or agent to do what a rule or a permission
stopped.

- Tell the user what blocks you, what you tried, the exact question or access
  you need, and your recommendation.
- Record it in `docs/memory/progress.md` with the status blocked
  (`docs/context-and-memory.md`).
- Go on with work the block does not touch, or stop there.

## No placeholders in code

Code is never committed as a stub, such as a `// TODO: implement this` comment
or a function that returns made-up data. Finish it, or leave it out and record
the follow-up in `docs/memory/progress.md`. The `TODO(phase-0)` markers in
`product/` are different: they mark questions for the user, and the product gate
checks them.
