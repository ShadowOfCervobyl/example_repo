// @vitest-environment node
// Edge cases W1 did not cover.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkDocs } from "./check-docs.mjs";
import {
  byRule,
  expectWellFormed,
  initRepo,
  isolateEnv,
  makeSymlink,
  removeTrees,
} from "./test-support.mjs";

beforeAll(isolateEnv);
afterAll(() => {
  removeTrees();
  vi.unstubAllEnvs();
});

const md = (...lines) => `${lines.join("\n")}\n`;
const TITLES = Array.from({ length: 14 }, (_, index) => `Item ${index + 1}`);
const dod = (titles = TITLES) => titles.map((title, index) => `${index + 1}. **${title}.** Why.`);

const BASE = {
  "AGENTS.md": md("# Agents", "", "## Definition of done", "", ...dod()),
  "CLAUDE.md": md("Read AGENTS.md."),
  ".gemini/settings.json": '{ "context": { "fileName": "AGENTS.md" } }\n',
  ".github/copilot-instructions.md": md("Read AGENTS.md."),
  ".cursor/rules/agents.mdc": md("Read AGENTS.md."),
  ".github/pull_request_template.md": md(
    "## Definition of done",
    "",
    ...dod().map((item) => item.replace(/^\d+\./, "- [ ]")),
  ),
  "docs/definition-of-done.md": md("# Definition of done", "", ...dod()),
  "docs/guide.md": md("# Guide"),
  "package.json": JSON.stringify({ scripts: { lint: "eslint ." } }),
  ".agents/skills/README.md": md("# Skills"),
};

function root(overrides = {}, { link = "../.agents/skills" } = {}) {
  const files = Object.entries({ ...BASE, ...overrides }).filter(([, text]) => text !== null);
  const tree = initRepo(Object.fromEntries(files));
  if (link !== null) makeSymlink(tree, ".claude/skills", link);
  return tree;
}

async function check(overrides, options) {
  return expectWellFormed(await checkDocs({ root: root(overrides, options) }));
}

describe("baseline", () => {
  it("finds nothing in the minimal tree", async () => {
    expect(await check()).toEqual([]);
  });
});

describe("Markdown reading", () => {
  it("reads CRLF files, double-backtick code and closing hashes on headings", async () => {
    const text = md("# Title ##", "", "Run ``npm run nope`` and see ``docs/gone.md``.").replace(
      /\n/g,
      "\r\n",
    );
    const findings = await check({ "README.md": text });
    expect(findings.map((finding) => [finding.rule, finding.line])).toEqual([
      ["npm-script", 3],
      ["path", 3],
    ]);
  });

  it("treats ~~~ fences and longer closing fences as fences", async () => {
    const text = md(
      "~~~",
      "[a](gone.md)",
      "~~~",
      "````md",
      "[b](gone.md)",
      "`````",
      "[c](gone.md)",
    );
    expect(await check({ "docs/page.md": text })).toMatchObject([{ rule: "link", line: 7 }]);
  });

  it("runs an unclosed fence to the end of the file", async () => {
    expect(await check({ "docs/page.md": md("```", "[a](gone.md)") })).toEqual([]);
  });
});

describe("links", () => {
  it("checks reference definitions, root-relative and encoded targets", async () => {
    const text = md(
      "[ref]: gone.md",
      "[root](/docs/guide.md) and [space](my%20page.md)",
      "[ok-ref]: ./guide.md 'Title'",
    );
    const findings = await check({ "docs/page.md": text, "docs/my page.md": md("# Page") });
    expect(byRule(findings, "link")).toMatchObject([{ line: 1 }]);
  });

  it("does not read a link inside inline code", async () => {
    expect(await check({ "docs/page.md": md("Write `[a](gone.md)` like this.") })).toEqual([]);
  });

  it("reports a broken link in a root file once, as a link", async () => {
    const findings = await check({ "README.md": md("See [guide](docs/gone.md).") });
    expect(findings).toMatchObject([{ rule: "link", file: "README.md", line: 1 }]);
  });
});

describe("paths", () => {
  it("resolves `@/` import specifiers like the module resolver", async () => {
    const files = {
      "src/types/shared.types.ts": "export type Shared = 1;\n",
      "src/ui/button/index.tsx": "export {};\n",
      "README.md": md("Import `@/types/shared.types` and `@/ui/button`, not `@/types/gone`."),
    };
    const findings = await check(files);
    expect(findings).toMatchObject([{ rule: "path", file: "README.md", line: 1 }]);
    expect(findings[0].message).toContain("@/types/gone");
  });

  it("still wants the exact file for a path without `@/`", async () => {
    const files = {
      "src/types/shared.types.ts": "export type Shared = 1;\n",
      "README.md": md("Not `src/types/shared.types`."),
    };
    expect(await check(files)).toMatchObject([{ rule: "path", line: 1 }]);
  });
});

describe("npm scripts", () => {
  it("skips flags before the name and ignores a bare `npm run`", async () => {
    const text = md("Run npm run --silent lint.", "List them with npm run", "npm run -s nope");
    expect(await check({ "README.md": text })).toMatchObject([{ rule: "npm-script", line: 3 }]);
  });

  it("reports a missing package.json once", async () => {
    const findings = await check({ "package.json": null, "README.md": md("npm run lint") });
    expect(findings).toMatchObject([{ rule: "npm-script", file: "package.json" }]);
  });
});

describe("skill frontmatter", () => {
  /** AGENTS.md names the skill in its Skills list, which check-docs compares with the folders. */
  const listed = (dir) => ({
    "AGENTS.md": `${BASE["AGENTS.md"]}${md("", "## Skills", "", `- \`${dir}\`: for this test.`)}`,
  });
  const skill = (dir, ...front) => ({
    ...listed(dir),
    [`.agents/skills/${dir}/SKILL.md`]: md("---", ...front, "---", "", "# Skill"),
  });

  it.each([
    ["a literal block", ["name: lit", "description: |", "  Use when testing.", "  Two lines."]],
    ["a single-quoted string", ["name: quoted", "description: 'It''s for tests.'"]],
    ["a plain scalar over two lines", ["name: plain", "description: Use when", "  testing."]],
    ["comments and blank lines", ["# comment", "name: commented", "", "description: Use. # note"]],
  ])("reads %s", async (_case, front) => {
    const dir = front[front.findIndex((line) => line.startsWith("name:"))].slice(6);
    expect(await check(skill(dir, ...front))).toEqual([]);
  });

  it("flags a frontmatter that never closes", async () => {
    const files = {
      ...listed("open"),
      ".agents/skills/open/SKILL.md": md("---", "name: open", "description: x"),
    };
    expect(await check(files)).toMatchObject([{ rule: "skill" }]);
  });

  it("flags a missing name once", async () => {
    expect(await check(skill("nameless", "description: Use when testing."))).toMatchObject([
      { rule: "skill" },
    ]);
  });

  it("flags a skills folder without SKILL.md", async () => {
    expect(await check({ ".agents/skills/notes/readme.txt": "notes\n" })).toMatchObject([
      { rule: "skill", file: ".agents/skills/notes" },
    ]);
  });
});

describe("entry files", () => {
  it("flags a missing AGENTS.md in the rules that need it", async () => {
    const findings = await check({ "AGENTS.md": null });
    expect(findings.map((finding) => finding.rule).sort()).toEqual(["dod", "entry-size"]);
  });

  it("flags .claude/skills when it is a plain file", async () => {
    const findings = await check({ ".claude/skills": "../.agents/skills\n" }, { link: null });
    expect(findings).toMatchObject([{ rule: "skill-link", file: ".claude/skills" }]);
  });
});

describe("definition of done", () => {
  it("compares with the first 14-item file when docs/definition-of-done.md is off", async () => {
    const findings = await check({
      "docs/definition-of-done.md": md("# Definition of done", "", ...dod(TITLES.slice(1))),
    });
    expect(findings).toMatchObject([{ rule: "dod", file: "docs/definition-of-done.md" }]);
  });

  it("reads an item without a bold title as an empty title", async () => {
    const items = dod().map((item, index) => (index === 1 ? "2. No bold here." : item));
    const findings = await check({ "AGENTS.md": md("# Definition of done", "", ...items) });
    expect(findings).toMatchObject([{ rule: "dod", file: "AGENTS.md" }]);
    expect(findings[0].message).toMatch(/\b2\b/);
  });

  it("flags a heading with no list under it", async () => {
    const findings = await check({ "AGENTS.md": md("## Definition of done", "", "Soon.") });
    expect(findings).toMatchObject([{ rule: "dod", file: "AGENTS.md" }]);
  });
});
