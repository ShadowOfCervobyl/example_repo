// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { contract, resolveSkills } from "./repo-skills.mjs";
const read = (path) => readFileSync(path, "utf8");
const entry = read("AGENTS.md");
const mandatoryCount = 16;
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
    .slice(0, mandatoryCount)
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
it("loads every registered specialty independently, without activating neighbors", () => {
  const names = entry
    .split("## Skills")[1]
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => l.split("`")[1]);
  const required = resolveSkills([]).map((s) => s.name);
  expect(required).toEqual(names.slice(0, mandatoryCount));
  for (const name of names.slice(mandatoryCount)) {
    const args = ["--skill=" + name];
    const selected = resolveSkills([...args, ...args]);
    expect(selected.map((s) => s.name)).toEqual([...required, name]);
    expect(selected.at(-1).reason).toBe("explicit");
  }
});
