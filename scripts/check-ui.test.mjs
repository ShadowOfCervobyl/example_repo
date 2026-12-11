// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { checkUi, main } from "./check-ui.mjs";
import {
  FINDING_LINE,
  byRule,
  expectWellFormed,
  lastLine,
  makeTree,
  outputLines,
  removeTrees,
  runCli,
  runMain,
} from "./test-support.mjs";

afterAll(removeTrees);

const md = (...lines) => `${lines.join("\n")}\n`;

const VOICE = md(
  "# Voice and tone",
  "",
  "## Banned phrases",
  "",
  "- `seamless` — say `what it does` instead.",
  "- `world-class`",
  "- leverage",
  "",
  "## Words we like",
  "",
  "- `not-banned` is fine.",
);

const STRINGS = md(
  "export const strings = {",
  '  cta: "Get started",',
  '  empty: "Nothing here yet.",',
  "} as const;",
);

const BASE_FILES = {
  "product/voice-and-tone.md": VOICE,
  "src/content/strings.ts": STRINGS,
  "src/app/page.tsx": md(
    "export default function Page() {",
    '  return <main className="bg-background-default p-component-md text-lg">Hello</main>;',
    "}",
  ),
  "src/styles/globals.css": md(
    "body {",
    "  color: var(--color-foreground-default);",
    "  font-family: var(--font-sans);",
    "}",
  ),
};

/** A temp tree that passes check-ui, changed by `overrides` (null deletes a file). */
function uiRoot(overrides = {}) {
  const merged = Object.entries({ ...BASE_FILES, ...overrides });
  return makeTree(Object.fromEntries(merged.filter(([, content]) => content !== null)));
}

async function check(overrides) {
  return expectWellFormed(await checkUi({ root: uiRoot(overrides) }));
}

const component = (jsx) => md("export const Badge = () => (", `  ${jsx}`, ");");
const cssRule = (declaration) => md("a {", `  ${declaration}`, "}");

describe("checkUi baseline", () => {
  it("finds nothing when values come from tokens and strings avoid banned phrases", async () => {
    expect(await check()).toEqual([]);
  });
});

describe("rule raw-color", () => {
  it("flags a hex colour in TSX, with its line", async () => {
    const findings = await check({
      "src/components/badge.tsx": component('<span style={{ color: "#ff0000" }}>New</span>'),
    });
    expect(findings).toMatchObject([
      { rule: "raw-color", file: "src/components/badge.tsx", line: 2 },
    ]);
  });

  it("flags 3-, 4-, 6- and 8-digit hex colours in CSS", async () => {
    const css = md(
      "a {",
      "  color: #fff;",
      "  color: #ffff;",
      "  color: #ffffff;",
      "  color: #ff000080;",
      "}",
    );
    const findings = await check({ "src/styles/links.css": css });
    expect(byRule(findings, "raw-color")).toHaveLength(findings.length);
    expect(findings.map((finding) => finding.line).sort((a, b) => a - b)).toEqual([2, 3, 4, 5]);
  });

  it.each([
    "rgb(0 0 0)",
    "rgba(0, 0, 0, 0.5)",
    "hsl(200 50% 50%)",
    "hsla(200, 50%, 50%, 1)",
    "oklch(70% 0.1 200)",
    "oklab(70% 0.1 0.1)",
    "lab(50% 40 59)",
    "lch(50% 40 59)",
    "color(display-p3 1 0 0)",
  ])("flags %s", async (value) => {
    const findings = await check({ "src/styles/links.css": cssRule(`color: ${value};`) });
    expect(findings).toMatchObject([{ rule: "raw-color", file: "src/styles/links.css", line: 2 }]);
  });

  it("ignores token references, anchors and look-alike names", async () => {
    const findings = await check({
      "src/lib/paint.ts": md(
        "export const setColor = (name: string) => name;",
        'setColor("brand");',
        'export const anchor = "#about";',
      ),
      "src/styles/links.css": cssRule("color: var(--color-brand-default);"),
    });
    expect(findings).toEqual([]);
  });

  it("says to use a token or add the value to design/tokens/", async () => {
    const findings = await check({ "src/styles/links.css": cssRule("color: #fff;") });
    expect(findings).toMatchObject([{ rule: "raw-color" }]);
    expect(findings[0].fix).toContain("design/tokens");
  });
});

describe("rule raw-px", () => {
  it("flags px lengths in CSS, Tailwind arbitrary values and TS strings", async () => {
    const findings = await check({
      "src/styles/links.css": cssRule("margin: 12px;"),
      "src/components/badge.tsx": component('<span className="w-[12px]">New</span>'),
      "src/lib/sizes.ts": md('export const hairline = "0.5px";'),
    });
    expect(findings).toHaveLength(3);
    expect(findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: "raw-px", file: "src/styles/links.css", line: 2 }),
        expect.objectContaining({ rule: "raw-px", file: "src/components/badge.tsx", line: 2 }),
        expect.objectContaining({ rule: "raw-px", file: "src/lib/sizes.ts", line: 1 }),
      ]),
    );
  });

  it("ignores Tailwind classes that merely contain px", async () => {
    const findings = await check({
      "src/components/badge.tsx": component('<span className="px-4 py-2">New</span>'),
    });
    expect(findings).toEqual([]);
  });
});

describe("rule raw-font", () => {
  it("flags a literal font stack in CSS", async () => {
    const findings = await check({
      "src/styles/links.css": cssRule('font-family: "Inter", sans-serif;'),
    });
    expect(findings).toMatchObject([{ rule: "raw-font", file: "src/styles/links.css", line: 2 }]);
  });

  it("flags a literal fontFamily in TSX", async () => {
    const findings = await check({
      "src/components/badge.tsx": component(
        '<span style={{ fontFamily: "Inter, sans-serif" }}>New</span>',
      ),
    });
    expect(findings).toMatchObject([
      { rule: "raw-font", file: "src/components/badge.tsx", line: 2 },
    ]);
  });

  it("accepts fonts that come from tokens", async () => {
    const findings = await check({
      "src/styles/links.css": cssRule("font-family: var(--font-sans);"),
      "src/components/badge.tsx": component(
        "<span style={{ fontFamily: tokens.font.sans }}>New</span>",
      ),
    });
    expect(findings).toEqual([]);
  });
});

describe("files check-ui reads", () => {
  const rawCss = md(
    "a {",
    "  color: #fff;",
    "  margin: 12px;",
    '  font-family: "Inter", sans-serif;',
    "}",
  );
  const rawTs = md('export const raw = "#fff 12px rgb(0 0 0)";');

  it.each([
    ["src/styles/tokens.css", rawCss],
    ["src/styles/tokens.ts", rawTs],
    ["src/lib/colors.test.ts", rawTs],
    ["src/components/card.spec.tsx", rawTs],
  ])("skip the exempt file %s", async (file, content) => {
    expect(await check({ [file]: content })).toEqual([]);
  });

  it.each([
    ["scripts/build.mjs", rawTs],
    ["design/preview.css", rawCss],
  ])("leave %s alone: only src/ is scanned", async (file, content) => {
    expect(await check({ [file]: content })).toEqual([]);
  });
});

describe("rule banned-phrase", () => {
  const strings = (...entries) =>
    md("export const strings = {", ...entries.map((entry) => `  ${entry}`), "} as const;");

  it("flags a banned phrase in strings.ts in any case, with its line", async () => {
    const findings = await check({
      "src/content/strings.ts": strings('cta: "Seamless checkout",'),
    });
    expect(findings).toMatchObject([
      { rule: "banned-phrase", file: "src/content/strings.ts", line: 2 },
    ]);
    expect(findings[0].message.toLowerCase()).toContain("seamless");
  });

  it("takes the whole bullet text when the bullet has no backticks", async () => {
    const findings = await check({
      "src/content/strings.ts": strings('hero: "We leverage your data",'),
    });
    expect(findings).toMatchObject([{ rule: "banned-phrase", line: 2 }]);
    expect(findings[0].message).toContain("leverage");
  });

  it("takes only the first backticked span of a bullet", async () => {
    const findings = await check({
      "src/content/strings.ts": strings(
        'note: "Say what it does instead",',
        'badge: "World-class support",',
      ),
    });
    expect(findings).toMatchObject([{ rule: "banned-phrase", line: 3 }]);
    expect(findings[0].message.toLowerCase()).toContain("world-class");
  });

  it("reads phrases only from the Banned phrases section", async () => {
    expect(await check({ "src/content/strings.ts": strings('tag: "not-banned",') })).toEqual([]);
  });

  it("checks only src/content/strings.ts", async () => {
    const findings = await check({
      "src/components/hero.tsx": component("<p>Seamless checkout</p>"),
    });
    expect(byRule(findings, "banned-phrase")).toEqual([]);
  });

  it("flags a missing product/voice-and-tone.md", async () => {
    const findings = await check({ "product/voice-and-tone.md": null });
    expect(findings).toMatchObject([{ rule: "banned-phrase", file: "product/voice-and-tone.md" }]);
  });

  it("flags a voice file without the Banned phrases heading", async () => {
    const voice = VOICE.replace("## Banned phrases", "## Phrases to avoid");
    const findings = await check({ "product/voice-and-tone.md": voice });
    expect(findings).toMatchObject([{ rule: "banned-phrase", file: "product/voice-and-tone.md" }]);
  });

  it("flags a missing src/content/strings.ts", async () => {
    const findings = await check({ "src/content/strings.ts": null });
    expect(findings).toMatchObject([{ rule: "banned-phrase", file: "src/content/strings.ts" }]);
  });
});

describe("main", () => {
  it("prints the summary and returns 0 on a clean tree", async () => {
    const result = await runMain(main, [], { cwd: uiRoot() });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-ui: ok");
  });

  it("returns 2 with usage on stderr for an unknown flag", async () => {
    const result = await runMain(main, ["--nope"], { cwd: uiRoot() });
    expect(result.code).toBe(2);
    expect(result.stderr).toMatch(/usage/i);
  });
});

describe("CLI", () => {
  it("exits 0 with the summary line on a clean tree", () => {
    const result = runCli("check-ui.mjs", [], { cwd: uiRoot() });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-ui: ok");
  });

  it("exits 1 with one line per finding, then the count", () => {
    const root = uiRoot({
      "src/components/badge.tsx": component('<span style={{ color: "#ff0000" }}>New</span>'),
    });
    const result = runCli("check-ui.mjs", [], { cwd: root });
    expect(result.code).toBe(1);
    const [finding, summary] = outputLines(result.stdout);
    expect(finding).toMatch(FINDING_LINE);
    expect(finding.startsWith("src/components/badge.tsx:2 raw-color: ")).toBe(true);
    expect(summary).toBe("check-ui: 1 finding(s)");
  });

  it("exits 2 on an unknown flag", () => {
    expect(runCli("check-ui.mjs", ["--bogus"], { cwd: uiRoot() }).code).toBe(2);
  });
});
