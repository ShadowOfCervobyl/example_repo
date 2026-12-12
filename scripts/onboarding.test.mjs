// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { contract, route } from "./repo-skills.mjs";
const read = (path) => readFileSync(path, "utf8");
const entry = read("AGENTS.md");
const rules = entry + "\n" + contract();
it.each([
  ["completion", "docs/definition-of-done.md"],
  ["startup", "docs/memory/progress.md"],
  ["verification", "npm run verify:full"],
  ["phase zero", "--gate=product"],
  ["promotion", "current tested staging SHA"],
  ["design", "generated tokens"],
  ["tracking", "object_action"],
  ["regression", "Reproduce each bug"],
  ["decisions", "ADR-000"],
  ["interfaces", "public module entry points"],
  ["disputed tests", "Stop and ask"],
  ["content", "src/content/strings.ts"],
])("makes %s guidance discoverable", (_topic, needle) => expect(rules).toContain(needle));

it("keeps all agent pointers on the same entry", () => {
  for (const file of [
    "CLAUDE.md",
    ".gemini/settings.json",
    ".github/copilot-instructions.md",
    ".cursor/rules/agents.mdc",
  ])
    expect(read(file)).toContain("AGENTS.md");
});
it("loads every mandatory body in entry order even after a handoff", () => {
  const names = entry
    .split("## Skills")[1]
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .slice(0, 13)
    .map((l) => l.split("\x60")[1]);
  const expected = names
    .map((name) =>
      read(".agents/skills/" + name + "/SKILL.md")
        .split("\n---\n")[1]
        .trim()
        .replaceAll("(guide.md)", "(.agents/skills/" + name + "/guide.md)"),
    )
    .join("\n\n");
  expect(contract()).toBe(expected);
});
it.each([
  ["research competitors", ["discovery", "growth"]],
  [
    "mobile screen tracking",
    ["platforms", "design-system", "accessibility", "analytics-tracking", "assurance"],
  ],
  ["fix a schema migration", ["plan-a-change", "data-systems", "diagnosing-bugs", "tdd"]],
  ["review project memory", ["knowledge", "repo-memory", "independent-review"]],
  ["implement an API module", ["engineering", "project-architecture", "codebase-design", "tdd"]],
])("routes %s to existing procedures", (task, skills) => {
  const selected = route(task);
  expect(selected).toEqual(expect.arrayContaining(skills));
  for (const name of selected)
    expect(read(".agents/skills/" + name + "/SKILL.md")).toContain("name: " + name);
});
