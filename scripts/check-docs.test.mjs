// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { checkDocs, main } from "./check-docs.mjs";
import {
  FINDING_LINE,
  byRule,
  expectWellFormed,
  lastLine,
  makeSymlink,
  makeTree,
  outputLines,
  removeTrees,
  runCli,
  runMain,
} from "./test-support.mjs";

afterAll(removeTrees);

/** Joins lines into file content that ends with a newline. */
const md = (...lines) => `${lines.join("\n")}\n`;

const DOD_TITLES = [
  "Built to the approved plan",
  "Follows repo structure, rules and naming",
  "Tests first, then green",
  "Verify passes",
  "Lint, types and format clean",
  "Observed working",
  "Docs updated",
  "Events, accessibility and performance hold",
  "No secrets",
  "Reviewed with fresh context",
  "Memory updated",
  "Signed off",
  "Committed locally",
  "Nothing claimed without evidence",
];

const MARKERS = { ordered: (n) => `${n}.`, bullet: () => "-", checklist: () => "- [ ]" };

/** A DoD list in the given style; item 3 wraps onto a second line, as Prettier writes it. */
function dodList(style, { titles = DOD_TITLES, end = "." } = {}) {
  const indent = style === "ordered" ? "   " : "  ";
  return titles
    .map((title, index) => {
      const item = `${MARKERS[style](index + 1)} **${title}${end}** What item ${index + 1} asks for.`;
      return index === 2 ? `${item}\n${indent}It wraps onto a second line.` : item;
    })
    .join("\n");
}

const agentsMd = (dod = dodList("ordered"), heading = "## Definition of done") =>
  md(
    "# Agents",
    "",
    "Start with `docs/guide.md`.",
    "",
    "## Commands",
    "",
    "- `npm run lint` checks style.",
    "",
    heading,
    "",
    dod,
    "",
    "## After the list",
    "",
    "- Not an item of the list above.",
  );

const prTemplate = (dod = dodList("checklist")) =>
  md(
    "## Summary",
    "",
    "Describe the change.",
    "",
    "## Type",
    "",
    "- [ ] Feature",
    "- [ ] Fix",
    "",
    "## Definition of done",
    "",
    dod,
  );

const skillFile = (frontmatter, body = md("# Skill", "", "Body.")) =>
  `---\n${frontmatter}---\n${body}`;

const BASE_FILES = {
  "AGENTS.md": agentsMd(),
  "CLAUDE.md": md("Read `AGENTS.md` first."),
  ".gemini/settings.json": md("{", '  "context": { "fileName": ["AGENTS.md"] }', "}"),
  ".github/copilot-instructions.md": md("Read `AGENTS.md` before you change anything."),
  ".cursor/rules/agents.mdc": md(
    "---",
    "alwaysApply: true",
    "---",
    "",
    "Read AGENTS.md before you change anything.",
  ),
  ".github/pull_request_template.md": prTemplate(),
  "docs/definition-of-done.md": md("# Definition of done", "", dodList("ordered")),
  "docs/guide.md": md(
    "# Guide",
    "",
    "Run `npm run lint` before you commit. The rules: [agents](../AGENTS.md).",
  ),
  "package.json": JSON.stringify(
    {
      name: "fixture",
      private: true,
      scripts: { lint: "eslint .", "check:docs": "node scripts/check-docs.mjs" },
    },
    null,
    2,
  ),
  ".agents/skills/README.md": md("# Skills", "", "One folder per skill."),
  ".agents/skills/sample-skill/SKILL.md": skillFile(
    md(
      "name: sample-skill",
      'description: "Use when a test needs a valid skill: it does nothing."',
    ),
  ),
  ".agents/skills/folded-skill/SKILL.md": skillFile(
    md(
      "name: folded-skill",
      "description: >",
      "  Use when a test needs a folded description that",
      "  spans two lines.",
      "license: MIT",
      "disable-model-invocation: true",
      "metadata:",
      '  version: "1.0"',
    ),
  ),
};

/** A temp tree that meets every rule, changed by `overrides` (null deletes a file). */
function docsRoot(overrides = {}, { skillsLink = "../.agents/skills" } = {}) {
  const merged = Object.entries({ ...BASE_FILES, ...overrides });
  const root = makeTree(Object.fromEntries(merged.filter(([, content]) => content !== null)));
  if (skillsLink !== null) makeSymlink(root, ".claude/skills", skillsLink);
  return root;
}

async function check(overrides = {}, options = {}) {
  const root = docsRoot(overrides, options);
  return expectWellFormed(await checkDocs({ root, gate: options.gate }));
}

async function checkRule(rule, overrides, options) {
  return byRule(await check(overrides, options), rule);
}

function padToLines(text, lines) {
  const present = text.split("\n").length - 1;
  return text + "Filler line.\n".repeat(lines - present);
}

function padToBytes(text, bytes) {
  const missing = bytes - Buffer.byteLength(text);
  return `${text}${"x".repeat(missing - 1)}\n`;
}

describe("checkDocs baseline", () => {
  it("finds nothing in a tree that meets every rule", async () => {
    expect(await check()).toEqual([]);
  });
});

describe("rule entry-size", () => {
  it("allows AGENTS.md at 150 lines", async () => {
    expect(await checkRule("entry-size", { "AGENTS.md": padToLines(agentsMd(), 150) })).toEqual([]);
  });

  it("flags AGENTS.md over 150 lines", async () => {
    const findings = await checkRule("entry-size", { "AGENTS.md": padToLines(agentsMd(), 151) });
    expect(findings).toMatchObject([{ rule: "entry-size", file: "AGENTS.md" }]);
  });

  it("allows AGENTS.md at 9,216 bytes", async () => {
    expect(await checkRule("entry-size", { "AGENTS.md": padToBytes(agentsMd(), 9216) })).toEqual(
      [],
    );
  });

  it("flags AGENTS.md over 9,216 bytes", async () => {
    const findings = await checkRule("entry-size", { "AGENTS.md": padToBytes(agentsMd(), 9217) });
    expect(findings).toMatchObject([{ rule: "entry-size", file: "AGENTS.md" }]);
  });

  it("allows CLAUDE.md at 1,024 bytes", async () => {
    const claude = padToBytes(BASE_FILES["CLAUDE.md"], 1024);
    expect(await checkRule("entry-size", { "CLAUDE.md": claude })).toEqual([]);
  });

  it("flags CLAUDE.md over 1,024 bytes", async () => {
    const claude = padToBytes(BASE_FILES["CLAUDE.md"], 1025);
    const findings = await checkRule("entry-size", { "CLAUDE.md": claude });
    expect(findings).toMatchObject([{ rule: "entry-size", file: "CLAUDE.md" }]);
  });

  it("flags the pair at 10,240 bytes, filed under AGENTS.md, though each file is within its limit", async () => {
    const findings = await checkRule("entry-size", {
      "AGENTS.md": padToBytes(agentsMd(), 9216),
      "CLAUDE.md": padToBytes(BASE_FILES["CLAUDE.md"], 1024),
    });
    expect(findings).toMatchObject([{ rule: "entry-size", file: "AGENTS.md" }]);
  });

  it("flags a missing CLAUDE.md", async () => {
    const findings = await checkRule("entry-size", { "CLAUDE.md": null });
    expect(findings).toMatchObject([{ rule: "entry-size", file: "CLAUDE.md" }]);
  });
});

describe("rule pointer", () => {
  it.each([".gemini/settings.json", ".github/copilot-instructions.md", ".cursor/rules/agents.mdc"])(
    "flags a missing %s",
    async (file) => {
      expect(await checkRule("pointer", { [file]: null })).toMatchObject([
        { rule: "pointer", file },
      ]);
    },
  );

  it("allows a pointer file of 5 lines", async () => {
    const copilot = md("Read `AGENTS.md` first.", "", "It holds the rules.", "", "Thanks.");
    expect(await checkRule("pointer", { ".github/copilot-instructions.md": copilot })).toEqual([]);
  });

  it("flags a pointer file over 5 lines", async () => {
    const copilot = md("Read `AGENTS.md` first.", "", "It holds the rules.", "", "Thanks.", "Bye.");
    const findings = await checkRule("pointer", { ".github/copilot-instructions.md": copilot });
    expect(findings).toMatchObject([{ rule: "pointer", file: ".github/copilot-instructions.md" }]);
  });

  it("flags a pointer file that does not mention AGENTS.md", async () => {
    const findings = await checkRule("pointer", {
      ".cursor/rules/agents.mdc": md("Read the docs."),
    });
    expect(findings).toMatchObject([{ rule: "pointer", file: ".cursor/rules/agents.mdc" }]);
  });

  it.each(["You MUST read AGENTS.md first.", "Never skip AGENTS.md."])(
    "flags a rule word in a pointer: %s",
    async (text) => {
      const findings = await checkRule("pointer", { ".github/copilot-instructions.md": md(text) });
      expect(findings).toMatchObject([
        { rule: "pointer", file: ".github/copilot-instructions.md" },
      ]);
    },
  );

  it("ignores must and never inside longer words", async () => {
    const copilot = md("Read AGENTS.md; nevertheless, mustard is fine.");
    expect(await checkRule("pointer", { ".github/copilot-instructions.md": copilot })).toEqual([]);
  });

  it("flags .gemini/settings.json that is not JSON", async () => {
    const findings = await checkRule("pointer", {
      ".gemini/settings.json": md("{ context: AGENTS.md"),
    });
    expect(findings).toMatchObject([{ rule: "pointer", file: ".gemini/settings.json" }]);
  });

  it("flags .gemini/settings.json whose context.fileName lacks AGENTS.md", async () => {
    const settings = JSON.stringify({ context: { fileName: ["GEMINI.md"] }, note: "AGENTS.md" });
    const findings = await checkRule("pointer", { ".gemini/settings.json": settings });
    expect(findings).toMatchObject([{ rule: "pointer", file: ".gemini/settings.json" }]);
  });

  it("accepts context.fileName given as a string", async () => {
    const settings = JSON.stringify({ context: { fileName: "AGENTS.md" } });
    expect(await checkRule("pointer", { ".gemini/settings.json": settings })).toEqual([]);
  });
});

describe("rule path", () => {
  const withSource = (files) => ({ "src/lib/api.ts": "export const api = 1;\n", ...files });

  it("flags a backticked repo path that does not exist", async () => {
    const readme = md("# Readme", "", "Read `docs/missing.md` next.");
    const findings = await checkRule("path", withSource({ "README.md": readme }));
    expect(findings).toMatchObject([{ rule: "path", file: "README.md", line: 3 }]);
    expect(findings[0].message).toContain("docs/missing.md");
  });

  it("accepts existing paths, with an anchor or a line suffix", async () => {
    const readme = md(
      "See `docs/guide.md`, `docs/guide.md#setup`, `src/lib/api.ts:12`, `docs/` and `AGENTS.md`.",
    );
    expect(await checkRule("path", withSource({ "README.md": readme }))).toEqual([]);
  });

  it("reads `@/x` as `src/x`", async () => {
    const readme = md("Import `@/lib/api.ts`.", "Not `@/lib/gone.ts`.");
    const findings = await checkRule("path", withSource({ "README.md": readme }));
    expect(findings).toMatchObject([{ rule: "path", file: "README.md", line: 2 }]);
  });

  it("checks paths from the repo root, whichever file names them", async () => {
    const nested = md("# Nested", "", "Uses `src/lib/api.ts`.", "Not `src/lib/nope.ts`.");
    const findings = await checkRule("path", withSource({ "docs/nested.md": nested }));
    expect(findings).toMatchObject([{ rule: "path", file: "docs/nested.md", line: 4 }]);
  });

  it("ignores tokens that are not repo paths", async () => {
    const readme = md(
      "`lib/api.ts` has no top-level `lib`.",
      "Placeholders: `src/modules/<name>/index.ts`, `docs/*.md`, `src/{a,b}.ts`, `$HOME/notes`.",
      "A space: `docs/a b.md`. A URL: `https://example.com/docs/x.md`. A command: `npm run lint`.",
    );
    expect(await checkRule("path", withSource({ "README.md": readme }))).toEqual([]);
  });

  it("ignores backticked paths inside fenced code blocks", async () => {
    const readme = md("# Readme", "", "```md", "See `docs/missing.md`.", "```");
    expect(await checkRule("path", withSource({ "README.md": readme }))).toEqual([]);
  });

  describe("in a skill's files (Agent Skills name bundled files from the skill's folder)", () => {
    const SKILL = ".agents/skills/sample-skill";
    // Path line 7: frontmatter (lines 1-4), then "# Skill", a blank line, the line itself.
    const skillMd = (line) =>
      skillFile(
        md("name: sample-skill", "description: Use when a test needs it."),
        md("# Skill", "", line),
      );
    // A top-level scripts/ folder makes `scripts/...` tokens repo paths.
    const withScripts = (files) => ({ "scripts/check.mjs": "export {};\n", ...files });

    it("accepts a path that exists from the skill's folder, also in a nested file", async () => {
      const files = withScripts({
        [`${SKILL}/scripts/loop.sh`]: "echo loop\n",
        [`${SKILL}/SKILL.md`]: skillMd("Run `scripts/loop.sh`."),
        [`${SKILL}/references/guide.md`]: md("# Guide", "", "Run `scripts/loop.sh`."),
      });
      expect(await checkRule("path", files)).toEqual([]);
    });

    it("accepts a path that exists from the repo root", async () => {
      const files = withScripts({
        [`${SKILL}/SKILL.md`]: skillMd("Read `docs/guide.md`, then run `scripts/check.mjs`."),
      });
      expect(await checkRule("path", files)).toEqual([]);
    });

    it("flags a path that exists in neither place, and says both places", async () => {
      const files = withScripts({
        [`${SKILL}/scripts/loop.sh`]: "echo loop\n",
        [`${SKILL}/SKILL.md`]: skillMd("Run `scripts/gone.sh`."),
      });
      const findings = await checkRule("path", files);
      expect(findings).toMatchObject([{ rule: "path", file: `${SKILL}/SKILL.md`, line: 7 }]);
      expect(findings[0].fix).toContain("from the repo root or from the skill's folder");
    });

    it("reads paths in every other file from the repo root only, the skills README too", async () => {
      const files = withScripts({
        [`${SKILL}/scripts/loop.sh`]: "echo loop\n",
        "docs/tools/scripts/loop.sh": "echo loop\n",
        "docs/tools/notes.md": md("Run `scripts/loop.sh`."),
        ".agents/skills/README.md": md("# Skills", "", "Run `scripts/loop.sh`."),
      });
      expect(await checkRule("path", files)).toMatchObject([
        { rule: "path", file: ".agents/skills/README.md", line: 3 },
        { rule: "path", file: "docs/tools/notes.md", line: 1 },
      ]);
    });
  });
});

describe("rule npm-script", () => {
  it("flags `npm run` of a script that package.json lacks", async () => {
    const findings = await checkRule("npm-script", {
      "README.md": md("# Readme", "", "Run `npm run nope` first."),
    });
    expect(findings).toMatchObject([{ rule: "npm-script", file: "README.md", line: 3 }]);
    expect(findings[0].message).toContain("nope");
  });

  it("checks commands inside fenced code blocks too", async () => {
    const readme = md("# Readme", "", "```bash", "npm run missing-in-fence", "```");
    const findings = await checkRule("npm-script", { "README.md": readme });
    expect(findings).toMatchObject([{ rule: "npm-script", file: "README.md", line: 4 }]);
  });

  it("accepts existing scripts, with arguments", async () => {
    const readme = md(
      "Run `npm run check:docs -- --gate=product`.",
      "",
      "```bash",
      "npm run lint",
      "```",
    );
    expect(await checkRule("npm-script", { "README.md": readme })).toEqual([]);
  });

  it("ignores a placeholder name", async () => {
    expect(await checkRule("npm-script", { "README.md": md("Run `npm run <name>`.") })).toEqual([]);
  });
});

describe("rule link", () => {
  const withSource = (files) => ({ "src/lib/api.ts": "export const api = 1;\n", ...files });

  it("flags a relative link to a missing file", async () => {
    const guide = md("# Guide", "", "See [gone](missing.md).");
    const findings = await checkRule("link", { "docs/guide.md": guide });
    expect(findings).toMatchObject([{ rule: "link", file: "docs/guide.md", line: 3 }]);
  });

  it("resolves links from the folder of the file that holds them", async () => {
    const page = md(
      "[guide](guide.md), [up](../AGENTS.md), [folder](./) and [dot](./guide.md) resolve.",
      "[root-style](src/lib/api.ts) does not: docs/src/lib/api.ts is missing.",
    );
    const findings = await checkRule("link", withSource({ "docs/page.md": page }));
    expect(findings).toMatchObject([{ rule: "link", file: "docs/page.md", line: 2 }]);
  });

  it("ignores web links, mail links and same-file anchors, and drops anchors from file links", async () => {
    const page = md(
      "[a](https://example.com/x.md) [b](http://example.com) [c](mailto:someone@example.com)",
      "[d](#top) [e](guide.md#setup)",
    );
    expect(await checkRule("link", { "docs/page.md": page })).toEqual([]);
  });

  it("ignores links inside fenced code blocks", async () => {
    const page = md("# Page", "", "```md", "[gone](missing.md)", "```");
    expect(await checkRule("link", { "docs/page.md": page })).toEqual([]);
  });
});

describe("rule skill", () => {
  const skillPath = (dir) => `.agents/skills/${dir}/SKILL.md`;
  const skillWith = (dir, frontmatter, body) => ({
    [skillPath(dir)]: skillFile(frontmatter, body),
  });
  const valid = (name, description = "Use when a test needs it.") =>
    md(`name: ${name}`, `description: ${description}`);

  it("flags a SKILL.md without frontmatter", async () => {
    const findings = await checkRule("skill", { [skillPath("no-front")]: md("# No frontmatter") });
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("no-front") }]);
  });

  it("flags a name that differs from its folder", async () => {
    const findings = await checkRule("skill", skillWith("other-name", valid("sample-skill")));
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("other-name") }]);
  });

  it("flags a name that is not lowercase letters, digits and hyphens", async () => {
    const findings = await checkRule("skill", skillWith("Bad_Skill", valid("Bad_Skill")));
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("Bad_Skill") }]);
  });

  it("accepts a 64-character name", async () => {
    const name = `a${"-b".repeat(31)}c`;
    expect(name).toHaveLength(64);
    expect(await checkRule("skill", skillWith(name, valid(name)))).toEqual([]);
  });

  it("flags a 65-character name", async () => {
    const name = `a${"-b".repeat(32)}`;
    expect(name).toHaveLength(65);
    const findings = await checkRule("skill", skillWith(name, valid(name)));
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath(name) }]);
  });

  it.each([
    ["missing", md("name: no-desc")],
    ["empty", md("name: no-desc", 'description: ""')],
  ])("flags a %s description", async (_case, frontmatter) => {
    const findings = await checkRule("skill", skillWith("no-desc", frontmatter));
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("no-desc") }]);
  });

  it("accepts a description of 1,024 characters", async () => {
    const frontmatter = valid("long-desc", "d".repeat(1024));
    expect(await checkRule("skill", skillWith("long-desc", frontmatter))).toEqual([]);
  });

  it("flags a description of 1,025 characters", async () => {
    const findings = await checkRule(
      "skill",
      skillWith("long-desc", valid("long-desc", "d".repeat(1025))),
    );
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("long-desc") }]);
  });

  it("measures a folded block description by its folded text", async () => {
    const frontmatter = md(
      "name: folded-long",
      "description: >",
      `  ${"a".repeat(600)}`,
      `  ${"b".repeat(600)}`,
    );
    const findings = await checkRule("skill", skillWith("folded-long", frontmatter));
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("folded-long") }]);
  });

  it("flags a top-level key outside the allowed set", async () => {
    const frontmatter = md("name: versioned", "description: Use when testing.", "version: 1.0.0");
    const findings = await checkRule("skill", skillWith("versioned", frontmatter));
    expect(findings).toMatchObject([{ rule: "skill", file: skillPath("versioned") }]);
    expect(findings[0].message).toContain("version");
  });

  it("allows any keys nested under metadata", async () => {
    const frontmatter = md(
      "name: with-meta",
      "description: Use when testing.",
      "metadata:",
      "  author: someone",
      "  tags: [a, b]",
    );
    expect(await checkRule("skill", skillWith("with-meta", frontmatter))).toEqual([]);
  });

  it("accepts a body of 500 lines", async () => {
    const files = skillWith("long-body", valid("long-body"), "Line.\n".repeat(500));
    expect(await checkRule("skill", files)).toEqual([]);
  });

  it("flags a body of 501 lines", async () => {
    const files = skillWith("long-body", valid("long-body"), "Line.\n".repeat(501));
    expect(await checkRule("skill", files)).toMatchObject([
      { rule: "skill", file: skillPath("long-body") },
    ]);
  });
});

describe("rule skill-budget", () => {
  // Per skill: name (8) + description + path `.agents/skills/skill-0N/SKILL.md` (32).
  function budgetSkills(lastDescriptionLength) {
    const files = {
      ".agents/skills/sample-skill/SKILL.md": null,
      ".agents/skills/folded-skill/SKILL.md": null,
    };
    for (let n = 1; n <= 8; n += 1) {
      const name = `skill-0${n}`;
      const description = "x".repeat(n === 8 ? lastDescriptionLength : 960);
      files[`.agents/skills/${name}/SKILL.md`] = skillFile(
        md(`name: ${name}`, `description: ${description}`),
      );
    }
    return files;
  }

  it("accepts names, descriptions and paths that total 8,000 characters", async () => {
    expect(await checkRule("skill-budget", budgetSkills(960))).toEqual([]);
  });

  it("flags a total of 8,001 characters", async () => {
    const findings = await checkRule("skill-budget", budgetSkills(961));
    expect(findings).toMatchObject([{ rule: "skill-budget" }]);
  });
});

describe("rule skill-link", () => {
  it("flags a missing .claude/skills", async () => {
    const findings = await checkRule("skill-link", {}, { skillsLink: null });
    expect(findings).toMatchObject([{ rule: "skill-link", file: ".claude/skills" }]);
  });

  it("flags .claude/skills that points somewhere else", async () => {
    const findings = await checkRule("skill-link", {}, { skillsLink: "../docs" });
    expect(findings).toMatchObject([{ rule: "skill-link", file: ".claude/skills" }]);
  });

  it("flags a copied folder in place of the link", async () => {
    const copy = {
      ".claude/skills/sample-skill/SKILL.md": BASE_FILES[".agents/skills/sample-skill/SKILL.md"],
    };
    const findings = await checkRule("skill-link", copy, { skillsLink: null });
    expect(findings).toMatchObject([{ rule: "skill-link", file: ".claude/skills" }]);
  });

  it("reports a problem in a skill once, not again through .claude/skills", async () => {
    const skill = skillFile(
      md("name: sample-skill", "description: Use when testing."),
      md("# Skill", "", "See [gone](missing.md)."),
    );
    const findings = await check({ ".agents/skills/sample-skill/SKILL.md": skill });
    expect(findings).toMatchObject([
      { rule: "link", file: ".agents/skills/sample-skill/SKILL.md", line: 7 },
    ]);
  });
});

describe("rule naming", () => {
  it.each([
    "docs/Bad_Name.md",
    "product/sub/CamelCase.md",
    "tech/decisions/ADR-001-choice.md",
    "design/tokens/TOKENS.md",
    "infra/run book.md",
    "docs/plans/Next Plan.md",
  ])("flags %s", async (file) => {
    expect(await checkRule("naming", { [file]: md("# Title") })).toMatchObject([
      { rule: "naming", file },
    ]);
  });

  it.each([
    "docs/README.md",
    "docs/getting-started.md",
    "infra/runbook-01.md",
    "CONTRIBUTING.md",
    "NAMING_CONVENTIONS.md",
    ".github/ISSUE_TEMPLATE/Bug_Report.md",
  ])("accepts %s", async (file) => {
    expect(await checkRule("naming", { [file]: md("# Title") })).toEqual([]);
  });
});

describe("rule dod", () => {
  it("accepts the same titles as a bullet list", async () => {
    expect(await checkRule("dod", { "AGENTS.md": agentsMd(dodList("bullet")) })).toEqual([]);
  });

  it("compares titles without trailing punctuation", async () => {
    const findings = await checkRule("dod", {
      "AGENTS.md": agentsMd(dodList("ordered", { end: "" })),
      ".github/pull_request_template.md": prTemplate(dodList("checklist", { end: ":" })),
    });
    expect(findings).toEqual([]);
  });

  it("names the file and the first differing position", async () => {
    const titles = DOD_TITLES.map((title, index) => (index === 6 ? "Something else" : title));
    const template = prTemplate(dodList("checklist", { titles }));
    const findings = await checkRule("dod", { ".github/pull_request_template.md": template });
    expect(findings).toMatchObject([{ rule: "dod", file: ".github/pull_request_template.md" }]);
    expect(findings[0].message).toMatch(/\b7\b/);
  });

  it("flags a list that does not have 14 items", async () => {
    const agents = agentsMd(dodList("ordered", { titles: DOD_TITLES.slice(0, 13) }));
    const findings = await checkRule("dod", { "AGENTS.md": agents });
    expect(findings).toMatchObject([{ rule: "dod", file: "AGENTS.md" }]);
  });

  it("flags a file without a Definition of done heading", async () => {
    const agents = agentsMd(dodList("ordered"), "## Checklist");
    expect(await checkRule("dod", { "AGENTS.md": agents })).toMatchObject([
      { rule: "dod", file: "AGENTS.md" },
    ]);
  });

  it("matches the heading case-insensitively", async () => {
    const agents = agentsMd(dodList("ordered"), "## DEFINITION OF DONE (14 items)");
    expect(await checkRule("dod", { "AGENTS.md": agents })).toEqual([]);
  });

  it("flags a missing docs/definition-of-done.md", async () => {
    const findings = await checkRule("dod", { "docs/definition-of-done.md": null });
    expect(findings).toMatchObject([{ rule: "dod", file: "docs/definition-of-done.md" }]);
  });

  it("reads .github/PULL_REQUEST_TEMPLATE.md when the lower-case name is absent", async () => {
    const findings = await checkRule("dod", {
      ".github/pull_request_template.md": null,
      ".github/PULL_REQUEST_TEMPLATE.md": prTemplate(),
    });
    expect(findings).toEqual([]);
  });

  it("flags a missing pull request template", async () => {
    const findings = await checkRule("dod", { ".github/pull_request_template.md": null });
    expect(findings).toMatchObject([{ rule: "dod", file: ".github/pull_request_template.md" }]);
  });

  it("takes the first list in the heading's section, also after a subheading", async () => {
    const doc = md(
      "# Definition of done",
      "",
      "Every change meets these items.",
      "",
      "## The items",
      "",
      dodList("ordered"),
      "",
      "## Why",
      "",
      "- A later list that is not counted.",
    );
    expect(await checkRule("dod", { "docs/definition-of-done.md": doc })).toEqual([]);
  });

  it("does not count nested items as items", async () => {
    const list = dodList("ordered").replace(
      "What item 1 asks for.",
      "What item 1 asks for.\n   - A nested note, not an item.",
    );
    const doc = md("# Definition of done", "", list);
    expect(await checkRule("dod", { "docs/definition-of-done.md": doc })).toEqual([]);
  });
});

describe("rule home-path", () => {
  const macHome = `/${"Users"}/alice/project`;

  it("flags a /home/<name> path", async () => {
    const findings = await checkRule("home-path", {
      "README.md": md("Clone to /home/alice/project."),
    });
    expect(findings).toMatchObject([{ rule: "home-path", file: "README.md", line: 1 }]);
  });

  it("flags a macOS home path", async () => {
    const findings = await checkRule("home-path", {
      "README.md": md("# Readme", `Clone to ${macHome}.`),
    });
    expect(findings).toMatchObject([{ rule: "home-path", file: "README.md", line: 2 }]);
  });

  it("flags home paths inside fenced code blocks too", async () => {
    const readme = md("# Readme", "```bash", "cd /home/alice", "```");
    const findings = await checkRule("home-path", { "README.md": readme });
    expect(findings).toMatchObject([{ rule: "home-path", file: "README.md", line: 3 }]);
  });

  it("is case-sensitive and skips placeholders", async () => {
    const readme = md(
      "GET /users/${id}",
      "GET /users/alice",
      "Not `/home/<name>` or /home/… either.",
    );
    expect(await checkRule("home-path", { "README.md": readme })).toEqual([]);
  });
});

describe("working documents in docs/plans", () => {
  it("get the naming rule only", async () => {
    const plan = md(
      "# Next steps",
      "",
      "Write `docs/not-yet.md`, link [it](not-yet.md), run `npm run not-yet`.",
      "Old notes lived in /home/alice/notes.",
    );
    expect(await check({ "docs/plans/0002-next-steps.md": plan })).toEqual([]);
  });

  it("except docs/plans/README.md, which gets every rule", async () => {
    const readme = md("# Plans", "", "See [gone](missing.md).");
    const findings = await check({ "docs/plans/README.md": readme });
    expect(findings).toMatchObject([{ rule: "link", file: "docs/plans/README.md", line: 3 }]);
  });
});

describe("scanned files", () => {
  it("skip dependency, build and report folders", async () => {
    const broken = md("[gone](missing.md) /home/alice `npm run nope`");
    const findings = await check({
      "node_modules/pkg/README.md": broken,
      ".next/notes.md": broken,
      "coverage/report.md": broken,
      "playwright-report/index.md": broken,
      "test-results/summary.md": broken,
    });
    expect(findings).toEqual([]);
  });
});

describe("rule phase-0 (product gate)", () => {
  const vision = md(
    "# Vision",
    "",
    "TODO(phase-0): write the vision with the user.",
    "",
    "## Bets",
    "",
    "TODO(phase-0)",
  );

  it("is off without the gate", async () => {
    expect(await checkRule("phase-0", { "product/vision.md": vision })).toEqual([]);
  });

  it("flags every TODO(phase-0) in product/ with the gate", async () => {
    const findings = await checkRule(
      "phase-0",
      { "product/vision.md": vision, "product/brand/voice.md": md("TODO(phase-0)") },
      { gate: "product" },
    );
    expect(findings).toHaveLength(3);
    expect(findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: "phase-0", file: "product/vision.md", line: 3 }),
        expect.objectContaining({ rule: "phase-0", file: "product/vision.md", line: 7 }),
        expect.objectContaining({ rule: "phase-0", file: "product/brand/voice.md", line: 1 }),
      ]),
    );
  });

  it("ignores markers outside product/", async () => {
    const guide = md("# Guide", "", "TODO(phase-0)");
    expect(await checkRule("phase-0", { "docs/guide.md": guide }, { gate: "product" })).toEqual([]);
  });
});

describe("main", () => {
  const gated = { "product/vision.md": md("# Vision", "", "TODO(phase-0)") };

  it("prints the summary and returns 0 on a clean tree", async () => {
    const result = await runMain(main, [], { cwd: docsRoot(gated) });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-docs: ok");
  });

  it("turns the product gate on with --gate=product", async () => {
    const result = await runMain(main, ["--gate=product"], { cwd: docsRoot(gated) });
    expect(result.code).toBe(1);
    const lines = outputLines(result.stdout);
    expect(lines[0]).toMatch(FINDING_LINE);
    expect(lines[0].startsWith("product/vision.md:3 phase-0: ")).toBe(true);
    expect(lastLine(result.stdout)).toBe("check-docs: 1 finding(s)");
  });

  it.each([["--nope"], ["--gate=launch"], ["extra-argument"]])(
    "returns 2 with usage on stderr for %s",
    async (arg) => {
      const result = await runMain(main, [arg], { cwd: docsRoot() });
      expect(result.code).toBe(2);
      expect(result.stderr).toMatch(/usage/i);
    },
  );
});

describe("CLI", () => {
  it("exits 0 with the summary line on a clean tree", () => {
    const result = runCli("check-docs.mjs", [], { cwd: docsRoot() });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-docs: ok");
  });

  it("exits 1 with one line per finding, then the count", () => {
    const root = docsRoot({ "docs/guide.md": md("# Guide", "", "See [gone](missing.md).") });
    const result = runCli("check-docs.mjs", [], { cwd: root });
    expect(result.code).toBe(1);
    const [finding, summary] = outputLines(result.stdout);
    expect(finding).toMatch(FINDING_LINE);
    expect(finding.startsWith("docs/guide.md:3 link: ")).toBe(true);
    expect(summary).toBe("check-docs: 1 finding(s)");
  });

  it("exits 2 on an unknown flag", () => {
    expect(runCli("check-docs.mjs", ["--bogus"], { cwd: docsRoot() }).code).toBe(2);
  });
});
