// @vitest-environment node
// Edge cases W1 did not cover.
import { afterAll, describe, expect, it } from "vitest";
import { checkUi } from "./check-ui.mjs";
import { byRule, expectWellFormed, makeTree, removeTrees } from "./test-support.mjs";

afterAll(removeTrees);

const md = (...lines) => `${lines.join("\n")}\n`;
const VOICE = md("# Voice", "", "## Banned phrases", "", "- `seamless`", "- `revolutionary`");

async function check(files) {
  const root = makeTree({
    "product/voice-and-tone.md": VOICE,
    "src/content/strings.ts": md("export const strings = {} as const;"),
    ...files,
  });
  return expectWellFormed(await checkUi({ root }));
}

describe("values check-ui accepts", () => {
  it.each([
    "font-family: inherit;",
    "font-family: var(--font-mono), monospace;",
    "color: var(--color-brand-default);",
    "margin: var(--spacing-4);",
  ])("accepts %s", async (declaration) => {
    expect(await check({ "src/styles/a.css": md("a {", `  ${declaration}`, "}") })).toEqual([]);
  });

  it("accepts a fontFamily string that is a CSS variable", async () => {
    const tsx = md('export const style = { fontFamily: "var(--font-sans)" };');
    expect(await check({ "src/lib/style.ts": tsx })).toEqual([]);
  });

  it("does not read an HTML entity as a hex colour", async () => {
    const tsx = md("export const Brace = () => <span>&#123;</span>;");
    expect(await check({ "src/components/brace.tsx": tsx })).toEqual([]);
  });
});

describe("values check-ui flags", () => {
  it("flags every raw value on a line, each once", async () => {
    const css = md("a {", "  border: 1px solid #000; margin: -12px 0.5px;", "}");
    const findings = await check({ "src/styles/a.css": css });
    expect(byRule(findings, "raw-color")).toHaveLength(1);
    expect(byRule(findings, "raw-px")).toHaveLength(3);
    expect(findings.every((finding) => finding.line === 2)).toBe(true);
  });

  it("quotes the value it found", async () => {
    const [finding] = await check({ "src/styles/a.css": md("a { color: #abcdef; }") });
    expect(finding.message).toContain("#abcdef");
  });

  it("flags a font-family declaration inside a TS template", async () => {
    const ts = md("export const css = `body { font-family: Arial, sans-serif; }`;");
    expect(await check({ "src/lib/css.ts": ts })).toMatchObject([{ rule: "raw-font", line: 1 }]);
  });
});

describe("banned phrases", () => {
  it("flags each banned phrase on a line", async () => {
    const strings = md(
      "export const strings = {",
      '  hero: "A seamless, revolutionary app",',
      "};",
    );
    const findings = await check({ "src/content/strings.ts": strings });
    expect(findings).toHaveLength(2);
    expect(findings.map((finding) => finding.line)).toEqual([2, 2]);
  });

  it("finds nothing when the section lists no phrases", async () => {
    const voice = md("# Voice", "", "## Banned phrases", "", "None yet.");
    const strings = md('export const strings = { hero: "Anything" };');
    const files = { "product/voice-and-tone.md": voice, "src/content/strings.ts": strings };
    expect(await check(files)).toEqual([]);
  });
});

describe("comments", () => {
  it("ignores values that only appear in comments", async () => {
    const css = md("a {", "  margin: var(--spacing-4); /* was 12px, #fff */", "}");
    const ts = md(
      "// Fixes #123: use 16px rhythm",
      "/**",
      " * rgb(0 0 0)",
      " */",
      "export const a = 1;",
    );
    expect(await check({ "src/styles/a.css": css, "src/lib/a.ts": ts })).toEqual([]);
  });

  it("still reads code after a string that holds //", async () => {
    const ts = md('export const link = { href: "https://example.com", color: "#fff" };');
    expect(await check({ "src/lib/link.ts": ts })).toMatchObject([{ rule: "raw-color", line: 1 }]);
  });
});

describe("file types", () => {
  it("scans JavaScript, TypeScript and CSS files, not Markdown", async () => {
    const raw = md('export const raw = "#fff";');
    const files = {
      "src/lib/raw.cjs": raw,
      "src/lib/raw.js": raw,
      "src/lib/raw.jsx": raw,
      "src/lib/raw.mjs": raw,
      "src/lib/raw.mts": raw,
      "src/README.md": md("Use #fff and 12px."),
      "src/lib/raw.ts": raw,
    };
    const findings = await check(files);
    expect(findings.map((finding) => finding.file)).toEqual([
      "src/lib/raw.cjs",
      "src/lib/raw.js",
      "src/lib/raw.jsx",
      "src/lib/raw.mjs",
      "src/lib/raw.mts",
      "src/lib/raw.ts",
    ]);
  });
});
