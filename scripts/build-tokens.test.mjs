// @vitest-environment node
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildTokens, main } from "./build-tokens.mjs";
import {
  FINDING_LINE,
  byRule,
  expectWellFormed,
  lastLine,
  makeTree,
  outputLines,
  readText,
  removeTrees,
  runCli,
  runMain,
} from "./test-support.mjs";

afterAll(removeTrees);

const CSS = "src/styles/tokens.css";
const TS = "src/styles/tokens.ts";
const INPUT = "design/tokens/tokens.json";

const token = (value, type) => ({ $value: value, $type: type });

/** A small copy of design/tokens/tokens.json: tiers, groups, references, a $description. */
const TOKENS = {
  $schema: "https://tr.designtokens.org/format/",
  $metadata: { tokenSetOrder: ["primitive", "semantic"] },
  primitive: {
    $description: "Raw values.",
    color: {
      brand: { 500: token("#3b82f6", "color"), 600: token("#2563eb", "color") },
      neutral: { 0: token("#ffffff", "color"), 900: token("#0f172a", "color") },
    },
    space: { 4: token("16px", "dimension") },
    radius: { md: token("8px", "dimension") },
    fontSize: { "2xl": token("24px", "dimension") },
    fontWeight: { bold: token(700, "fontWeight") },
    duration: { fast: token("150ms", "duration") },
  },
  semantic: {
    color: {
      background: {
        default: {
          ...token("{primitive.color.neutral.0}", "color"),
          $description: "Page background",
        },
      },
      brand: { default: token("{primitive.color.brand.600}", "color") },
    },
    space: { component: { md: token("{primitive.space.4}", "dimension") } },
  },
};

/** A deep copy of TOKENS that a test may change. */
const copyTokens = () => JSON.parse(JSON.stringify(TOKENS));

/** A temp tree holding token files (objects are written as JSON). */
function tokensRoot(files = { [INPUT]: TOKENS }) {
  const entries = Object.entries(files).map(([file, content]) => [
    file,
    typeof content === "string" ? content : JSON.stringify(content, null, 2),
  ]);
  return makeTree(Object.fromEntries(entries));
}

async function build(root, options = {}) {
  return expectWellFormed(await buildTokens({ root, ...options }));
}

/** Compiles generated TypeScript and returns its exports. */
function loadModule(source) {
  const { outputText, diagnostics } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true,
  });
  expect(diagnostics).toEqual([]);
  const sandbox = { exports: {} };
  runInNewContext(outputText, sandbox);
  return sandbox.exports;
}

describe("buildTokens output", () => {
  let root;
  let css;
  let source;

  beforeAll(async () => {
    root = tokensRoot();
    expect(await build(root)).toEqual([]);
    css = readText(root, CSS);
    source = readText(root, TS);
  });

  it("opens both files with a do-not-edit header that names the command", () => {
    for (const text of [css, source]) {
      const [first] = text.split("\n");
      expect(first).toMatch(/^(\/\*|\/\/)/);
      expect(first).toContain("npm run tokens:build");
      expect(first).toMatch(/do not edit/i);
    }
  });

  it("puts the tokens in a Tailwind v4 @theme block", () => {
    expect(css).toMatch(/@theme\s*\{/);
  });

  it.each([
    "--color-brand-500: #3b82f6;",
    "--color-neutral-0: #ffffff;",
    "--spacing-4: 16px;",
    "--radius-md: 8px;",
    "--text-2xl: 24px;",
    "--font-weight-bold: 700;",
    "--duration-fast: 150ms;",
  ])("names a token by its Tailwind namespace, without its tier: %s", (declaration) => {
    expect(css).toContain(declaration);
  });

  it.each([
    "--color-background-default: var(--color-neutral-0);",
    "--color-brand-default: var(--color-brand-600);",
    "--spacing-component-md: var(--spacing-4);",
  ])("writes a reference as var() of the token it names: %s", (declaration) => {
    expect(css).toContain(declaration);
  });

  it("exports the resolved values as a const object, with a type", () => {
    expect(source).toContain("export const tokens");
    expect(source).toContain("as const");
    expect(source).toMatch(/export type Tokens\b/);
    const { tokens } = loadModule(source);
    expect(tokens.primitive.color.brand["500"]).toBe("#3b82f6");
    expect(tokens.primitive.fontWeight.bold).toBe(700);
    expect(tokens.semantic.color.background.default).toBe("#ffffff");
    expect(tokens.semantic.space.component.md).toBe("16px");
    expect(JSON.stringify(tokens)).not.toContain("$");
  });

  it("writes the same bytes on every build", async () => {
    await build(root);
    expect(readText(root, CSS)).toBe(css);
    expect(readText(root, TS)).toBe(source);
    const other = tokensRoot();
    await build(other);
    expect(readText(other, CSS)).toBe(css);
    expect(readText(other, TS)).toBe(source);
  });
});

describe("buildTokens input", () => {
  it("reads every JSON file under design/tokens/ in path order and resolves references across files", async () => {
    const root = tokensRoot({
      "design/tokens/b.json": { color: { alpha: token("{color.zeta}", "color") } },
      "design/tokens/a.json": { color: { zeta: token("#000000", "color") } },
      "design/tokens/themes/dark.json": { color: { night: token("{color.zeta}", "color") } },
    });
    expect(await build(root)).toEqual([]);
    const css = readText(root, CSS);
    const zeta = css.indexOf("--color-zeta: #000000;");
    const alpha = css.indexOf("--color-alpha: var(--color-zeta);");
    const night = css.indexOf("--color-night: var(--color-zeta);");
    expect(zeta).toBeGreaterThan(-1);
    expect(alpha).toBeGreaterThan(zeta);
    expect(night).toBeGreaterThan(alpha);
  });

  it("inherits $type from the enclosing group", async () => {
    const root = tokensRoot({
      [INPUT]: { color: { $type: "color", accent: { $value: "#ff0000" } } },
    });
    expect(await build(root)).toEqual([]);
    expect(readText(root, CSS)).toContain("--color-accent: #ff0000;");
  });

  it("builds today's design/tokens/tokens.json without findings", async () => {
    const real = readFileSync(new URL("../design/tokens/tokens.json", import.meta.url), "utf8");
    const root = tokensRoot({ [INPUT]: real });
    expect(await build(root)).toEqual([]);
    expect(existsSync(join(root, CSS))).toBe(true);
    expect(existsSync(join(root, TS))).toBe(true);
  });
});

describe("invalid input", () => {
  it.each([
    ["a token without $value", { color: { bad: { $type: "color" } } }, "token-value", "color.bad"],
    ["an unknown $type", { color: { bad: token("#ffffff", "colour") } }, "token-type", "color.bad"],
    [
      "a token with no $type of its own or from a group",
      { color: { bad: { $value: "#ffffff" } } },
      "token-type",
      "color.bad",
    ],
    [
      "a colour that is neither hex nor a reference",
      { color: { bad: token("blue", "color") } },
      "token-value",
      "color.bad",
    ],
    [
      "a colour function",
      { color: { bad: token("rgb(0 0 0)", "color") } },
      "token-value",
      "color.bad",
    ],
    [
      "a dimension without a unit",
      { space: { bad: token("16", "dimension") } },
      "token-value",
      "space.bad",
    ],
    [
      "a semantic colour that is not a reference",
      { semantic: { color: { bad: token("#ffffff", "color") } } },
      "token-value",
      "semantic.color.bad",
    ],
    [
      "an unresolved reference",
      { color: { bad: token("{color.nope}", "color") } },
      "token-reference",
      "color.bad",
    ],
    [
      "a token that references itself",
      { color: { bad: token("{color.bad}", "color") } },
      "token-reference",
      "color.bad",
    ],
  ])("flags %s, naming the token path", async (_case, tokens, rule, path) => {
    const findings = await build(tokensRoot({ [INPUT]: tokens }));
    expect(findings).toMatchObject([{ rule, file: INPUT }]);
    expect(findings[0].message).toContain(path);
  });

  it("flags a reference cycle, naming a token in it", async () => {
    const tokens = { color: { a: token("{color.b}", "color"), b: token("{color.a}", "color") } };
    const findings = await build(tokensRoot({ [INPUT]: tokens }));
    expect(findings.length).toBeGreaterThan(0);
    expect(byRule(findings, "token-reference")).toHaveLength(findings.length);
    expect(findings.map((finding) => finding.message).join("\n")).toMatch(/color\.(a|b)\b/);
  });

  it("flags two tokens that map to the same CSS variable", async () => {
    const tokens = {
      primitive: { color: { brand: { default: token("#000000", "color") } } },
      semantic: {
        color: { brand: { default: token("{primitive.color.brand.default}", "color") } },
      },
    };
    const findings = await build(tokensRoot({ [INPUT]: tokens }));
    expect(findings).toMatchObject([{ rule: "token-name", file: INPUT }]);
    expect(findings[0].message).toContain("primitive.color.brand.default");
    expect(findings[0].message).toContain("semantic.color.brand.default");
  });

  it("flags a token file that is not JSON", async () => {
    const findings = await build(
      tokensRoot({ [INPUT]: TOKENS, "design/tokens/broken.json": "{ not json" }),
    );
    expect(findings).toMatchObject([{ rule: "token-json", file: "design/tokens/broken.json" }]);
  });

  it("writes nothing when the input has findings", async () => {
    const root = tokensRoot({ [INPUT]: { color: { bad: token("blue", "color") } } });
    await build(root);
    expect(existsSync(join(root, CSS))).toBe(false);
    expect(existsSync(join(root, TS))).toBe(false);
  });
});

describe("buildTokens check mode", () => {
  async function builtRoot() {
    const root = tokensRoot();
    expect(await build(root)).toEqual([]);
    expect([CSS, TS].filter((file) => existsSync(join(root, file)))).toEqual([CSS, TS]);
    return root;
  }

  it("finds nothing right after a build", async () => {
    expect(await build(await builtRoot(), { check: true })).toEqual([]);
  });

  it("flags a hand-edited generated file and says to rebuild from design/tokens/", async () => {
    const root = await builtRoot();
    writeFileSync(join(root, CSS), `${readText(root, CSS)}/* hand edit */\n`);
    const findings = await build(root, { check: true });
    expect(findings).toMatchObject([{ rule: "tokens-drift", file: CSS }]);
    expect(findings[0].fix).toContain("npm run tokens:build");
  });

  it("flags a missing generated file", async () => {
    const root = await builtRoot();
    rmSync(join(root, TS));
    expect(await build(root, { check: true })).toMatchObject([{ rule: "tokens-drift", file: TS }]);
  });

  it("flags output that no longer matches the input", async () => {
    const root = await builtRoot();
    const changed = copyTokens();
    changed.primitive.color.brand["500"].$value = "#000000";
    writeFileSync(join(root, INPUT), JSON.stringify(changed, null, 2));
    const findings = await build(root, { check: true });
    expect(
      byRule(findings, "tokens-drift")
        .map((finding) => finding.file)
        .sort(),
    ).toEqual([CSS, TS]);
  });

  it("never writes files", async () => {
    const root = tokensRoot();
    const findings = await build(root, { check: true });
    expect(findings.map((finding) => finding.file).sort()).toEqual([CSS, TS]);
    expect(existsSync(join(root, CSS))).toBe(false);
    expect(existsSync(join(root, TS))).toBe(false);
  });
});

describe("main", () => {
  it("builds, then checks clean, printing the summary", async () => {
    const root = tokensRoot();
    const built = await runMain(main, [], { cwd: root });
    expect(built.code).toBe(0);
    expect(lastLine(built.stdout)).toBe("build-tokens: ok");
    expect([CSS, TS].filter((file) => existsSync(join(root, file)))).toEqual([CSS, TS]);
    const checked = await runMain(main, ["--check"], { cwd: root });
    expect(checked.code).toBe(0);
    expect(lastLine(checked.stdout)).toBe("build-tokens: ok");
  });

  it("returns 2 with usage on stderr for an unknown flag", async () => {
    const result = await runMain(main, ["--nope"], { cwd: tokensRoot() });
    expect(result.code).toBe(2);
    expect(result.stderr).toMatch(/usage/i);
  });
});

describe("CLI", () => {
  it("exits 0 after writing both files", () => {
    const root = tokensRoot();
    const result = runCli("build-tokens.mjs", [], { cwd: root });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("build-tokens: ok");
    expect(existsSync(join(root, CSS))).toBe(true);
    expect(existsSync(join(root, TS))).toBe(true);
  });

  it("exits 1 on drift with --check, one line per finding, then the count", () => {
    const root = tokensRoot();
    expect(runCli("build-tokens.mjs", [], { cwd: root }).code).toBe(0);
    writeFileSync(join(root, CSS), `${readText(root, CSS)}/* hand edit */\n`);
    const result = runCli("build-tokens.mjs", ["--check"], { cwd: root });
    expect(result.code).toBe(1);
    const [finding, summary] = outputLines(result.stdout);
    expect(finding).toMatch(FINDING_LINE);
    expect(finding.startsWith(`${CSS} tokens-drift: `)).toBe(true);
    expect(summary).toBe("build-tokens: 1 finding(s)");
  });

  it("exits 2 on an unknown flag", () => {
    expect(runCli("build-tokens.mjs", ["--bogus"], { cwd: tokensRoot() }).code).toBe(2);
  });
});
