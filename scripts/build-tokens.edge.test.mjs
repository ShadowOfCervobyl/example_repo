// @vitest-environment node
// Edge cases W1 did not cover.
import { statSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { buildTokens } from "./build-tokens.mjs";
import { expectWellFormed, makeTree, readText, removeTrees } from "./test-support.mjs";

afterAll(removeTrees);

const CSS = "src/styles/tokens.css";
const TS = "src/styles/tokens.ts";
const INPUT = "design/tokens/tokens.json";
const token = (value, type) => ({ $value: value, $type: type });

function tokensRoot(files) {
  const entries = Object.entries(files).map(([file, content]) => [
    file,
    typeof content === "string" ? content : JSON.stringify(content, null, 2),
  ]);
  return makeTree(Object.fromEntries(entries));
}

async function build(root, options = {}) {
  return expectWellFormed(await buildTokens({ root, ...options }));
}

/** Builds `tokens` as the only input; returns the findings and the CSS (or undefined). */
async function buildOne(tokens) {
  const root = tokensRoot({ [INPUT]: tokens });
  const findings = await build(root);
  return { findings, css: findings.length === 0 ? readText(root, CSS) : undefined, root };
}

describe("value types", () => {
  it.each([
    [
      "a font stack, quoting names that need it",
      { fontFamily: { sans: token(["Inter", "Segoe UI", "sans-serif"], "fontFamily") } },
      '--font-sans: Inter, "Segoe UI", sans-serif;',
    ],
    [
      "a single font name",
      { fontFamily: { mono: token("Fira Code", "fontFamily") } },
      '--font-mono: "Fira Code";',
    ],
    [
      "a font weight keyword as its number",
      { fontWeight: { strong: token("semi-bold", "fontWeight") } },
      "--font-weight-strong: 600;",
    ],
    ["a number", { lineHeight: { tight: token(1.25, "number") } }, "--leading-tight: 1.25;"],
    [
      "a cubic Bézier curve",
      { easing: { out: token([0, 0, 0.2, 1], "cubicBezier") } },
      "--ease-out: cubic-bezier(0, 0, 0.2, 1);",
    ],
    [
      "a group name in camelCase",
      { zIndex: { modalLayer: token(10, "number") } },
      "--z-index-modal-layer: 10;",
    ],
    [
      "a negative rem dimension",
      { space: { pull: token("-0.5rem", "dimension") } },
      "--spacing-pull: -0.5rem;",
    ],
    ["a percentage", { radius: { round: token("50%", "dimension") } }, "--radius-round: 50%;"],
    [
      "a duration in seconds",
      { duration: { slow: token("1.5s", "duration") } },
      "--duration-slow: 1.5s;",
    ],
    [
      "a 4-digit hex colour",
      { color: { glass: token("#fff8", "color") } },
      "--color-glass: #fff8;",
    ],
  ])("writes %s", async (_case, tokens, declaration) => {
    const { findings, css } = await buildOne(tokens);
    expect(findings).toEqual([]);
    expect(css).toContain(declaration);
  });

  it("keeps resolved values in TypeScript: arrays stay arrays, keywords become numbers", async () => {
    const { root } = await buildOne({
      fontFamily: { sans: token(["Inter", "sans-serif"], "fontFamily") },
      fontWeight: { strong: token("semi-bold", "fontWeight") },
    });
    const source = readText(root, TS);
    expect(source).toContain('"sans": [\n      "Inter",\n      "sans-serif"\n    ]');
    expect(source).toContain('"strong": 600');
  });

  it.each([
    ["a hex colour with bad digits", { color: { bad: token("#ggg", "color") } }, "color.bad"],
    ["a font weight of 0", { fontWeight: { bad: token(0, "fontWeight") } }, "fontWeight.bad"],
    [
      "a font weight keyword DTCG does not know",
      { fontWeight: { bad: token("heavyish", "fontWeight") } },
      "fontWeight.bad",
    ],
    ["a duration without a unit", { duration: { bad: token("fast", "duration") } }, "duration.bad"],
    [
      "a number given as a string",
      { lineHeight: { bad: token("1.5", "number") } },
      "lineHeight.bad",
    ],
    ["an empty font stack", { fontFamily: { bad: token([], "fontFamily") } }, "fontFamily.bad"],
    [
      "a curve with three numbers",
      { easing: { bad: token([0, 0, 1], "cubicBezier") } },
      "easing.bad",
    ],
    [
      "a curve whose x is above 1",
      { easing: { bad: token([0, 0, 2, 1], "cubicBezier") } },
      "easing.bad",
    ],
    ["a bare value where a token belongs", { color: { bad: "#ffffff" } }, "color.bad"],
  ])("flags %s as token-value", async (_case, tokens, path) => {
    const { findings } = await buildOne(tokens);
    expect(findings).toMatchObject([{ rule: "token-value", file: INPUT }]);
    expect(findings[0].message).toContain(path);
  });

  it("flags a DTCG composite type it cannot write yet as token-type", async () => {
    const shadow = { color: "#000000", offsetX: "0px", offsetY: "1px", blur: "2px", spread: "0px" };
    const { findings } = await buildOne({ shadow: { sm: token(shadow, "shadow") } });
    expect(findings).toMatchObject([{ rule: "token-type", file: INPUT }]);
    expect(findings[0].message).toContain("shadow.sm");
    expect(findings[0].message).toContain("shadow");
  });
});

describe("groups", () => {
  it("accepts empty groups and groups that hold only a description", async () => {
    const tokens = {
      component: {},
      notes: { $description: "Later." },
      color: { a: token("#000000", "color") },
    };
    expect((await buildOne(tokens)).findings).toEqual([]);
  });
});

describe("references", () => {
  it("writes the direct reference in CSS and the final value in TypeScript", async () => {
    const tokens = {
      color: {
        a: token("#123456", "color"),
        b: token("{color.a}", "color"),
        c: token("{color.b}", "color"),
      },
    };
    const { findings, css, root } = await buildOne(tokens);
    expect(findings).toEqual([]);
    expect(css).toContain("--color-c: var(--color-b);");
    expect(readText(root, TS)).toContain('"c": "#123456"');
  });

  it.each([
    [
      "a group",
      {
        color: { brand: { 500: token("#000000", "color") }, bad: token("{color.brand}", "color") },
      },
    ],
    [
      "a token of another type",
      { space: { 4: token("16px", "dimension") }, color: { bad: token("{space.4}", "color") } },
    ],
  ])("flags a reference to %s", async (_case, tokens) => {
    const { findings } = await buildOne(tokens);
    expect(findings).toMatchObject([{ rule: "token-reference", file: INPUT }]);
    expect(findings[0].message).toContain("color.bad");
  });

  it("reports a broken reference once, at its source, not at every token that uses it", async () => {
    const tokens = { color: { a: token("{color.nope}", "color"), b: token("{color.a}", "color") } };
    const { findings } = await buildOne(tokens);
    expect(findings).toMatchObject([{ rule: "token-reference" }]);
    expect(findings[0].message).toContain("color.a");
  });

  it("does not report a token that only points into a cycle", async () => {
    const tokens = {
      color: {
        a: token("{color.b}", "color"),
        b: token("{color.a}", "color"),
        c: token("{color.a}", "color"),
      },
    };
    const { findings } = await buildOne(tokens);
    expect(findings.map((finding) => finding.message).join("\n")).not.toContain("color.c");
    expect(findings).toHaveLength(2);
  });
});

describe("input files", () => {
  it("flags a token path defined in two files, naming both", async () => {
    const root = tokensRoot({
      "design/tokens/a.json": { color: { x: token("#000000", "color") } },
      "design/tokens/b.json": { color: { x: token("#ffffff", "color") } },
    });
    const findings = await build(root);
    expect(findings).toMatchObject([{ rule: "token-name", file: "design/tokens/b.json" }]);
    expect(findings[0].message).toContain("color.x");
    expect(findings[0].message).toContain("design/tokens/a.json");
  });

  it("flags an empty design/tokens/", async () => {
    const findings = await build(tokensRoot({ "design/tokens/README.md": "# Tokens\n" }));
    expect(findings).toMatchObject([{ rule: "token-json", file: "design/tokens" }]);
  });

  it("flags a token file whose top level is not an object", async () => {
    const findings = await build(tokensRoot({ [INPUT]: "[1, 2]" }));
    expect(findings).toMatchObject([{ rule: "token-json", file: INPUT }]);
  });
});

describe("writing", () => {
  it("leaves unchanged files alone", async () => {
    const root = tokensRoot({ [INPUT]: { color: { a: token("#000000", "color") } } });
    await build(root);
    const old = new Date("2020-01-01T00:00:00Z");
    utimesSync(join(root, CSS), old, old);
    expect(await build(root)).toEqual([]);
    expect(statSync(join(root, CSS)).mtime.toISOString()).toBe(old.toISOString());
  });

  it("reports only input findings in check mode when the input is invalid", async () => {
    const root = tokensRoot({ [INPUT]: { color: { bad: token("blue", "color") } } });
    const findings = await build(root, { check: true });
    expect(findings).toMatchObject([{ rule: "token-value", file: INPUT }]);
  });
});
