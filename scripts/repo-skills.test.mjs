// @vitest-environment node
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { contract, packet, resolveSkills, stale, snapshot } from "./repo-skills.mjs";
import { violations, visualOverrides } from "./lib/composition.mjs";

describe("entry and maintenance", () => {
  it("loads the same bundle from the client entry command", () => {
    const text = execFileSync(
      process.execPath,
      ["scripts/repo-skills.mjs", "--skill=analytics-tracking", "--skill=platforms"],
      { encoding: "utf8" },
    );
    expect(text).toContain(contract());
    expect(text).toContain("analytics-tracking");
    expect(text).toContain("platforms");
  });
  it("checks the live project without writing", () => {
    expect(
      execFileSync(process.execPath, ["scripts/repo-skills.mjs", "--check"], { encoding: "utf8" }),
    ).toBe("");
  });
  it("provides the mandatory contract on every task", () => {
    const core = contract();
    expect(resolveSkills([])).toHaveLength(13);
    expect(Buffer.byteLength(core)).toBeLessThan(8000);
  });
  it("detects changed, missing and newly governed files", () => {
    expect(stale({ a: "1", b: "2" }, { a: "2", c: "3" })).toEqual(["a", "b", "c"]);
    expect(stale({ a: "1" }, { a: "1" })).toEqual([]);
  });
  it("keeps decisions, project rules and active skills synchronized", () => {
    expect(stale(JSON.parse(readFileSync("docs/skills-lock.json", "utf8")), snapshot())).toEqual(
      [],
    );
  });
});
describe("page composition", () => {
  it("permits registered components", () => {
    expect(
      violations('import { Card } from "@/components/ui/Card"; export default () => <Card />'),
    ).toEqual([]);
  });
  it.each([
    "<div/>",
    "<Unknown/>",
    "<Card style={x}/>",
    '<Card className="p-2"/>',
    "<Card {...styles}/>",
  ])("rejects %s", (jsx) => {
    expect(
      violations('import { Card } from "@/components/ui/Card"; export default () => ' + jsx).length,
    ).toBeGreaterThan(0);
  });
  it("keeps the demo compliant", () => {
    expect(violations(readFileSync("src/app/page.tsx", "utf8"))).toEqual([]);
  });
});

describe("shared visual values", () => {
  it.each([
    '<path fill="red"/>',
    '<circle stroke={"blue"}/>',
    "const card={padding:12}; const element=<div style={card}/>",
    '<div className="p-[2rem]" />',
  ])("identifies %s", (source) => {
    expect(visualOverrides(source)).toHaveLength(1);
  });
  it.each([
    "const image={width:400}; const node=<img {...image}/>",
    '<path fill="currentColor"/>',
    "const card={padding:tokens.space}; const node=<div style={card}/>",
    '<div className="p-[var(--space)]" />',
  ])("preserves %s", (source) => {
    expect(visualOverrides(source)).toHaveLength(0);
  });
});

it("treats arbitrary prose and paths as data, never as selectors", () => {
  const required = resolveSkills([]);
  const content = readFileSync("AGENTS.md", "utf8");
  for (const data of [content, ...content.split("\n"), import.meta.url]) {
    expect(resolveSkills([data])).toEqual(required);
  }
  expect(() => resolveSkills(["--skill=../unknown"])).toThrow("Unknown skill");
});

describe("GAM context boundaries", () => {
  it("preserves every requested body and omits long guides from compact packets", () => {
    const groups = [
      ["diagnosing-bugs", "tdd"],
      ["project-design", "design-system", "accessibility", "tdd"],
      ["project-architecture", "codebase-design"],
      ["analytics-tracking", "assurance", "tdd"],
    ];
    for (const names of groups) {
      const args = names.map((name) => "--skill=" + name);
      const lean = packet(["--brief", ...args]);
      const full = packet(["--load", ...args]);
      expect(lean.startsWith(contract())).toBe(true);
      expect(Buffer.byteLength(lean)).toBeLessThan(0.8 * Buffer.byteLength(full));
      expect(Buffer.byteLength(lean)).toBeLessThan(12000);
      for (const name of names) {
        const path = ".agents/skills/" + name + "/SKILL.md";
        expect(lean).toContain(path);
        expect(full).toContain(path);
      }
    }
  });
  it("preserves complete implementation references", () => {
    for (const name of [
      "tdd",
      "diagnosing-bugs",
      "codebase-design",
      "analytics-tracking",
      "design-system",
      "accessibility",
    ]) {
      const args = ["--skill=" + name];
      const guide = readFileSync(".agents/skills/" + name + "/guide.md", "utf8");
      expect(packet(["--load", ...args])).toContain(guide);
      expect(packet(["--brief", ...args])).not.toContain(guide);
    }
  });
});

it("keeps instructions beyond internal Markdown separators", () => {
  const text = readFileSync(".agents/skills/grilling/SKILL.md", "utf8");
  const end = text.trim().split("\n").at(-1);
  expect(packet(["--load", "--skill=grilling"])).toContain(end);
  expect(packet(["--brief", "--skill=grilling"])).toContain(end);
});
