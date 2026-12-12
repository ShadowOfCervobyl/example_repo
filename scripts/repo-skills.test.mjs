// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { contract, route, stale, snapshot } from "./repo-skills.mjs";
import { violations } from "./lib/composition.mjs";

describe("entry and maintenance", () => {
  it("provides the mandatory contract on every task", () => {
    const core = contract();
    for (const name of [
      "GAM",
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
