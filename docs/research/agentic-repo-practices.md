# Agentic repo practices: verified sources

Checked on 2026-12-11. Every source was re-opened; only confirmed claims appear.

## Agent entry files and tool support

These sources back the rule that `AGENTS.md` is the only entry file, and that
`CLAUDE.md` and the Gemini, Copilot and Cursor files just point to it.

- Over 60,000 open-source projects use `AGENTS.md`, and one file works across
  Codex, Cursor, Gemini CLI, Copilot, Jules, Aider, Windsurf, Zed, Devin and
  others. [agents.md](https://agents.md), undated.
- By default Claude Code reads `AGENTS.md` only when no `CLAUDE.md` exists, so
  its docs suggest a `CLAUDE.md` that imports `@AGENTS.md`.
  [Claude Code: memory](https://code.claude.com/docs/en/memory), undated.
- Codex reads `AGENTS.override.md`, then `AGENTS.md`, then fallback names in
  each folder, joins them from the root down, and caps the result at 32 KiB by
  default.
  [Codex: AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
  undated.
- Copilot reads `.github/copilot-instructions.md`; on GitHub.com, path-scoped
  `.instructions.md` files work only for the cloud agent and code review.
  [GitHub Docs: repository instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions),
  undated.
- Copilot also reads `AGENTS.md` files anywhere in the tree, the nearest one
  winning, or a single root `CLAUDE.md` or `GEMINI.md`.
  [GitHub Docs: repository instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions),
  undated.
- Cursor project rules are `.mdc` files in `.cursor/rules` with `description`,
  `globs` and `alwaysApply` fields; `AGENTS.md` is one of four rule types, and
  nested ones are combined.
  [Cursor: rules](https://cursor.com/docs/context/rules), undated.
- Cursor became the Grok Build desktop app on 2026-11-30; `cursor.com/docs`
  pages now redirect to docs.grok.com, which still documents `.cursor/rules` and
  `.cursor/skills`.
  [Grok: Cursor is now Grok Build](https://grok.com/news/cursor-is-now-grok-build),
  2026-11-30.
- Gemini CLI loads `GEMINI.md` from the `.gemini` folder in the user's home
  directory, from parent folders and from subfolders; `context.fileName` adds
  `AGENTS.md`, and `/memory show` prints what loaded.
  [Gemini CLI: GEMINI.md](https://google-gemini.github.io/gemini-cli/docs/cli/gemini-md.html),
  undated.
- On 2026-06-18 Antigravity CLI replaced Gemini CLI for unpaid-tier and Google
  One users.
  [geminicli.com: GEMINI.md](https://geminicli.com/docs/cli/gemini-md/),
  2026-06-18.

## Skills and always-loaded rules

These back the split between rules, kept in `AGENTS.md`, and procedures, kept as
skills in `.agents/skills` with a `.claude/skills` link for Claude Code.

- In Vercel's evals on Next.js 16 APIs missing from training data, a docs index
  in `AGENTS.md` scored 100% and skills 53% to 79%; the skill went unused in 56%
  of cases.
  [Vercel](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals),
  2026-01-27.
- Vercel cut that index from 40 KB to 8 KB and recommends skills for actions a
  user triggers.
  [Vercel](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals),
  2026-01-27.
- The Agent Skills spec requires a `SKILL.md` with a `name` (lowercase, at most
  64 characters, matching its folder) and a `description` (at most 1,024
  characters); `scripts/`, `references/` and `assets/` are optional.
  [Agent Skills spec](https://agentskills.io/specification), undated.
- Skills load in three steps: about 100 tokens of metadata at start, a body
  under 5,000 tokens and 500 lines when used, and other files on demand, linked
  one level deep. [Agent Skills spec](https://agentskills.io/specification),
  undated.
- Claude Code's skills docs say to commit `.claude/skills/` and never mention
  `.agents/skills`; an issue asking Claude Code to read that folder is still
  open. [Claude Code: skills](https://code.claude.com/docs/en/skills), undated;
  [issue 31005](https://github.com/anthropics/claude-code/issues/31005),
  2026-03-05.
- Codex scans `.agents/skills` from the working folder up to the repo root; its
  first list holds each skill's name, description and path, within 2% of the
  context, or 8,000 characters if the window size is unknown.
  [Codex: skills](https://learn.chatgpt.com/docs/build-skills), undated.
- Copilot finds skills in `.github/skills`, `.claude/skills` and
  `.agents/skills`.
  [GitHub Docs: agent skills](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills),
  undated.
- Cursor loads skills from `.agents/skills` and `.cursor/skills`, and also from
  `.claude/skills` and `.codex/skills`.
  [Cursor: skills](https://cursor.com/docs/skills), undated.
- OpenAI keeps `AGENTS.md` to about 100 lines, as a map, and makes `docs/` the
  system of record for designs, specs, plans and tech debt.
  [OpenAI: harness engineering](https://openai.com/index/harness-engineering/),
  2026-02-11.
- HumanLayer advises a `CLAUDE.md` under 300 lines, linters rather than the
  model for style, pointers to other docs, and writing it by hand rather than
  with `/init`.
  [HumanLayer](https://www.humanlayer.dev/blog/writing-a-good-claude-md),
  2025-11-25.

## Context and memory

These back memory kept as plain files in `docs/memory/`, one task per session,
plans kept as files, and subagents that return short summaries.

- Anthropic advises the smallest set of high-signal tokens, loading files just
  in time, compaction, notes kept outside the context window, and subagents that
  return summaries of 1,000 to 2,000 tokens.
  [Anthropic: context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents),
  2025-09-29.
- In Anthropic's harness for long-running agents, the first session writes a
  progress file, a JSON feature list marked `passes: false` and an `init.sh`;
  each later session reads the progress file and git log, takes one feature and
  commits.
  [Anthropic: long-running harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents),
  2025-11-26.
- HumanLayer compacts progress into the plan file after each phase, keeps
  context use at 40% to 60%, and reviews plans rather than code.
  [HumanLayer: advanced context engineering](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md),
  dated Aug 20, year not shown.
- OpenAI checks execution plans into the repo, with progress and decision logs.
  [OpenAI: harness engineering](https://openai.com/index/harness-engineering/),
  2026-02-11.
- The Ralph tips have the agent commit a `progress.txt` to the repo and delete
  it after the sprint.
  [AI Hero: Ralph tips](https://www.aihero.dev/tips-for-ai-coding-with-ralph-wiggum),
  2026-01-08.

## Tests with agents

These back test-first work enforced by checks (`check-tests`, coverage
thresholds, Git hooks) rather than by instructions alone.

- In Böckeler's experiment, solutions built with agent-run test-driven
  development showed no meaningful difference in mutation scores from the rest.
  [Böckeler: TDD in the agent loop](https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html),
  2026-08-10.
- That approach used at least three times the tokens; measured ratios ran from
  2.96x to 8.50x.
  [Böckeler: TDD in the agent loop](https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html),
  2026-08-10.
- Agents still sometimes skipped or faked the red step.
  [Böckeler: TDD in the agent loop](https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html),
  2026-08-10.
- Kent Beck reports agents deleting tests to make them pass, according to the
  host's episode notes.
  [The Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/tdd-ai-agents-and-coding-with-kent),
  2025-06-11.
- Claude Code's best practices say to ask the agent for evidence: the command it
  ran and its output.
  [Claude Code: best practices](https://code.claude.com/docs/en/best-practices),
  undated.
- The same page shows a reviewer subagent told to skip style, and warns that a
  reviewer told to find problems always finds some.
  [Claude Code: best practices](https://code.claude.com/docs/en/best-practices),
  undated.
- The Ralph tips say never to commit while any feedback loop (types, tests or
  lint) fails.
  [AI Hero: Ralph tips](https://www.aihero.dev/tips-for-ai-coding-with-ralph-wiggum),
  2026-01-08.

## Code size and module boundaries

These back the ESLint size limits, imports between modules only through each
module's `index.ts`, and a modular monolith.

- ESLint's `max-lines-per-function` rule defaults to 50 lines.
  [ESLint: max-lines-per-function](https://eslint.org/docs/latest/rules/max-lines-per-function),
  undated.
- Ousterhout's deep module has a small interface in front of a lot of
  functionality, and hides most of its details.
  [Stanford CS 190 notes](https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=modularDesign),
  undated.
- OpenAI enforces a fixed layer order with custom linters and structural tests
  whose error messages say how to fix the problem.
  [OpenAI: harness engineering](https://openai.com/index/harness-engineering/),
  2026-02-11.
- Knip reports unused files, exports and dependencies.
  [Knip: getting started](https://knip.dev/overview/getting-started), undated.
- Fowler's Monolith First starts with a monolith designed for modularity and
  splits off services later; it sets no team-size threshold.
  [Fowler: MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html),
  2015-06-03.
- An article on 2026 trade-offs advises splitting out a service only under a
  specific, real pressure.
  [DEV Community](https://dev.to/aleksei_aleinikov/monolith-vs-microservices-in-2026-the-honest-trade-offs-5bb5),
  undated.

## Design tokens and UI

These back one token source that builds `tokens.css` and `tokens.ts`, and checks
that reject hand-written colours and sizes.

- The Design Tokens Community Group's format 2025.10 is its first stable
  version.
  [W3C Design Tokens Community Group](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/),
  2025-10-28.
- A later draft, dated 2026-09-08, is a preview that says not to implement it.
  [Design Tokens format draft](https://www.designtokens.org/tr/drafts/format/),
  2026-09-08.
- Style Dictionary v5's built-in formats cover iOS, Swift, Android, Compose and
  Flutter, but not React Native or email.
  [Style Dictionary: formats](https://styledictionary.com/reference/hooks/formats/predefined/),
  undated.
- In Tailwind v4, `@theme` variables decide which utilities exist and also
  become CSS variables.
  [Tailwind: theme variables](https://tailwindcss.com/docs/theme), undated.
- Setting a namespace such as `--color-*` to `initial` removes Tailwind's
  default utilities for it.
  [Tailwind: theme variables](https://tailwindcss.com/docs/theme), undated.
- The `tailwindcss/no-arbitrary-value` ESLint rule is off by default, and its
  docs cover Tailwind 3 and say nothing about v4.
  [eslint-plugin-tailwindcss](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/master/docs/rules/no-arbitrary-value.md),
  undated.

## Copy and voice

- Mailchimp keeps one voice everywhere and shifts tone with the reader's state
  of mind.
  [Mailchimp: voice and tone](https://styleguide.mailchimp.com/voice-and-tone/),
  undated.
- The Reuters Institute names delve, intricate, underscore and commendable as
  ChatGPT hallmarks, but says no single word proves a text is machine-written.
  [Reuters Institute](https://reutersinstitute.politics.ox.ac.uk/news/how-ai-generated-prose-diverges-human-writing-and-why-it-matters),
  2025-12-09.
- GOV.UK's A to Z style guide lists words to avoid, such as agenda and
  collaborate; its current writing pages give no reading-age figure.
  [GOV.UK: A to Z style guide](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/),
  undated.

## Analytics and consent

- PostHog advises lowercase snake_case event names, present-tense verbs from a
  fixed list, and a `category:object_action` pattern.
  [PostHog: best practices](https://posthog.com/docs/product-analytics/best-practices),
  undated.
- PostHog says event and property names should be fixed strings, never built at
  runtime.
  [PostHog: best practices](https://posthog.com/docs/product-analytics/best-practices),
  undated.
- Avo leaves the order of object and action, and the verb tense, to each team.
  [Avo: naming conventions](https://www.avo.app/docs/data-design/best-practices/naming-conventions),
  undated.
- EDPB Guidelines 2/2023 allow storing or reading data on a user's device only
  with consent or when needed for one of the listed purposes, and leave
  exemptions to case-by-case review.
  [EDPB Guidelines 2/2023](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf),
  2024-10-07.

## CI and supply chain

- GitHub advises pinning third-party actions to a full commit SHA.
  [GitHub Docs: secure use](https://docs.github.com/en/actions/reference/security/secure-use),
  undated.
- GitHub advises read-only `GITHUB_TOKEN` access by default, raised per job when
  needed.
  [GitHub Docs: secure use](https://docs.github.com/en/actions/reference/security/secure-use),
  undated.
- GitHub advises passing untrusted values to scripts through an environment
  variable, not an inline `${{ }}` expression.
  [GitHub Docs: secure use](https://docs.github.com/en/actions/reference/security/secure-use),
  undated.
- Rulesets stack with each other and with branch protection, and the most
  restrictive rule applies.
  [GitHub Docs: rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets),
  undated.
- Dependabot waits 3 days before version updates by default, even with no
  `cooldown` set; security updates skip the wait.
  [GitHub Docs: Dependabot options](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference),
  undated.
- Gitleaks takes no new features, only security patches, as its author's focus
  shifts to Betterleaks. [Gitleaks](https://github.com/gitleaks/gitleaks),
  undated.
- Gitleaks scans with `git`, `dir` or `stdin`; v8.19.0 deprecated `detect` and
  `protect`. [Gitleaks](https://github.com/gitleaks/gitleaks), undated.

## Agent security

- Claude Code's docs treat `CLAUDE.md` as advice and hooks as enforcement: a
  `PreToolUse` hook can block edits under a protected path such as
  `migrations/`, and a reviewer subagent can be limited to Read, Grep and Glob.
  [Claude Code: best practices](https://code.claude.com/docs/en/best-practices),
  undated.
- Claude Code `deny` rules hold in every permission mode, including auto and
  `bypassPermissions`.
  [Claude Code: best practices](https://code.claude.com/docs/en/best-practices),
  undated.
- OWASP's advice against prompt injection includes least privilege, human
  approval for high-risk actions, and keeping outside content separate and
  labelled.
  [OWASP: LLM01 prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/),
  undated.
- Simon Willison's lethal trifecta is private data, untrusted content and a way
  to send data out; he advises never combining all three.
  [Simon Willison](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/),
  2025-06-16.
- OWASP's Top 10 for Agentic Applications 2026 runs from ASI01 Agent Goal Hijack
  and ASI02 Tool Misuse and Exploitation to ASI10 Rogue Agents.
  [OWASP: agentic top 10](https://genai.owasp.org/top-10-for-agentic-applications-2026/),
  2025-12-09.

## Accessibility and performance

- WCAG 2.2 became a W3C Recommendation on 2023-10-05 and adds four AA criteria:
  2.4.11, 2.5.7, 2.5.8 and 3.3.8.
  [W3C: what's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/),
  2023-10-05.
- Playwright's guide runs `@axe-core/playwright`, expects an empty `violations`
  list, and narrows the rules with `withTags()`.
  [Playwright: accessibility testing](https://playwright.dev/docs/accessibility-testing),
  undated.
- Deque says axe finds on average 57% of WCAG issues automatically.
  [axe-core](https://github.com/dequelabs/axe-core), undated.
- Core Web Vitals pass at the 75th percentile when LCP is at most 2.5 s, INP at
  most 200 ms and CLS at most 0.1.
  [web.dev: Web Vitals](https://web.dev/articles/vitals), 2024-10-31.

## Case studies

- Spotify's Honk agent has a `verify` tool that runs formatters, linters and
  tests and summarizes their logs.
  [Spotify Engineering: context engineering, part 2](https://engineering.atspotify.com/2025/11/context-engineering-background-coding-agents-part-2),
  2025-11-24.
- In Anthropic's C compiler project, the test harness printed only a few lines,
  with `ERROR` and its reason on one line.
  [Anthropic: building a C compiler](https://www.anthropic.com/engineering/building-c-compiler),
  2026-02-05.
- Stripe uses unconditional global rules sparingly.
  [Stripe: Minions, part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2),
  2026-02-19.
