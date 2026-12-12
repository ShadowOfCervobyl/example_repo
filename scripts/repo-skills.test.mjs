// @vitest-environment node
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { contract, packet, resolveSkills, route, stale, snapshot } from "./repo-skills.mjs";
import { violations, visualOverrides } from "./lib/composition.mjs";

describe("entry and maintenance", () => {
  it("loads the same bundle from the client entry command", () => {
    const text = execFileSync(
      process.execPath,
      ["scripts/repo-skills.mjs", "fix", "mobile", "tracking"],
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
    for (const name of [
      "GAM",
      "# CI",
      "Ponytail",
      "Deslop",
      "Unslop",
      "Orwell",
      "Caveman",
      "Token efficiency",
      "Memory",
      "Hygiene",
      "Observability",
      "Structure",
      "TDD",
      "Architecture",
      "Design system",
    ])
      expect(core).toContain(name);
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
  it("routes mixed scope and paths", () => {
    expect(route("fix signup tracking on an iOS screen")).toEqual(
      expect.arrayContaining([
        "diagnosing-bugs",
        "analytics-tracking",
        "platforms",
        "design-system",
      ]),
    );
    expect(route("tech/decisions/adr-004-sync.md")).toContain("codebase-design");
    expect(route("PRD and roadmap")).toContain("product-management");
    expect(route("")).toEqual([]);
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

it("explains explicit and cross-platform skill selection without duplicates", () => {
  const skills = resolveSkills([
    "src\\app\\screen.tsx",
    "analytics",
    "--skill=media",
    "--skill=media",
  ]);
  expect(skills.filter((s) => s.reason === "mandatory")).toHaveLength(13);
  expect(skills.filter((s) => s.name === "media")).toEqual([
    { name: "media", reason: "explicit", path: ".agents/skills/media/SKILL.md" },
  ]);
  expect(skills.map((s) => s.name)).toEqual(
    expect.arrayContaining(["tdd", "assurance", "accessibility", "project-design"]),
  );
  expect(() => resolveSkills(["--skill=../unknown"])).toThrow("Unknown skill");
  expect(resolveSkills(["typo"])).toHaveLength(13);
});

describe("GAM context boundaries", () => {
  it.each([
    "fix broken validation",
    "implement missing component",
    "architecture decision",
    "analytics event",
  ])("keeps all required procedures and routes intact for %s", (task) => {
    const lean = packet(["--brief", task]);
    const full = packet(["--load", task]);
    expect(lean.startsWith(contract())).toBe(true);
    expect(Buffer.byteLength(lean)).toBeLessThan(0.8 * Buffer.byteLength(full));
    for (const name of route(task)) {
      const path = ".agents/skills/" + name + "/SKILL.md";
      expect(lean).toContain(path);
      expect(full).toContain(path);
    }
    expect(Buffer.byteLength(lean)).toBeLessThan(12000);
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
