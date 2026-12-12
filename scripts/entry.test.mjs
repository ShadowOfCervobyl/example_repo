// @vitest-environment node
import { expect, it } from "vitest";
import { git, initRepo, commitAll, removeTrees, runCli } from "./test-support.mjs";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

import { join } from "node:path";
import { contract, resolveSkills, route } from "./repo-skills.mjs";

function fixture(onTestFinished) {
  const cwd = initRepo();
  onTestFinished(removeTrees);
  for (const path of [
    ".agents/skills",
    "docs/memory",
    "docs/workflow.md",
    "docs/development-plan.md",
    "tech/decisions",
  ])
    cpSync(path, join(cwd, path), { recursive: true });
  commitAll(cwd, "init");
  const run = (...args) => runCli("repo-skills.mjs", args, { cwd });
  expect(run("--sync").code).toBe(0);
  return { cwd, run };
}

it("blocks entry and lock refresh for each missing mandatory skill", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  const lock = join(cwd, "docs/skills-lock.json");
  const before = readFileSync(lock, "utf8");
  for (const { path, name } of resolveSkills([])) {
    const file = join(cwd, path);
    rmSync(file);
    for (const args of [["--start", "lookup"], ["--sync"]]) {
      const result = run(...args);
      expect(result.code).toBe(1);
      expect(result.stdout).toBe("");
      expect(JSON.parse(result.stderr)).toMatchObject({ status: "blocked", missing: [name] });
    }
    expect(readFileSync(lock, "utf8")).toBe(before);
    cpSync(path, file);
  }
  expect(run("--check").code).toBe(0);
}, 20000);
it.each(["feedback retry timeout", "duplicate after retries", "request timed out"])(
  "routes %s",
  (task) => {
    expect(route(task)).toEqual(expect.arrayContaining(["tdd", "diagnosing-bugs"]));
  },
);
it("keeps audience research and read-only lookups focused", () => {
  expect(route("research freelance designers")).toEqual(["discovery"]);
  expect(route("which file defines the home page heading?")).toEqual([]);
  expect(
    resolveSkills(["--intent=lookup", "src/content/strings.ts src/app/page.tsx", "--skill=media"])
      .slice(13)
      .map((s) => s.name),
  ).toEqual(["media"]);
  expect(route("fix the home page heading")).toContain("tdd");
  expect(route("mobile signup consent tracking")).toContain("assurance");
});
it("compares read-only status without storing state or deleting files", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  const start = run("--start", "--intent=lookup", "heading");
  expect(start.code).toBe(0);
  expect(start.stdout).toContain("adr-002-styling-approach.md");
  expect(start.stdout).toContain("Follow the complete entry contract");
  const token = start.stdout.match(/--close=([a-f0-9]{64})/)[0];
  expect(run(token).code).toBe(0);
  expect(JSON.parse(run(token).stdout).workflow).toContain("## Read-only close");
  const file = join(cwd, "other.txt");
  writeFileSync(file, "not ours");
  expect(run(token).code).toBe(1);
  expect(readFileSync(file, "utf8")).toBe("not ours");
});

it.each([
  "locate duplicate after retries",
  "locate why request timed out",
  "locate and repair inaccessible screen",
])("keeps diagnosis for %s", (task) => {
  expect(route(task)).toEqual(expect.arrayContaining(["tdd", "diagnosing-bugs"]));
});
it("blocks hollow skill files even during lock refresh", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  writeFileSync(join(cwd, ".agents/skills/gam/SKILL.md"), "---\nname: gam\n---\n ");
  expect(run("--sync").code).toBe(1);
  expect(JSON.parse(run("--start").stderr).missing).toEqual(["gam"]);
});
it("supports a fresh native project before its first commit", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  rmSync(join(cwd, ".git"), { recursive: true });
  git(cwd, "init", "-q");
  const start = run("--start", "investigate retry timeout");
  expect(start.code).toBe(0);
  expect(start.stdout).toContain("node scripts/repo-skills.mjs --close=");
  expect(start.stdout).toContain("adr-002-styling-approach.md");
  expect(start.stdout).toContain(".agents/skills/diagnosing-bugs/SKILL.md");
  expect(run(start.stdout.match(/--close=\w+/)[0]).code).toBe(0);
  rmSync(join(cwd, ".agents/skills/gam/SKILL.md"));
  expect(JSON.parse(run("--start").stderr)).toMatchObject({ revision: null, missing: ["gam"] });
});

it.each([
  ["promotion blocked by unavailable vulnerability audit", ["delivery", "assurance"], ["media"]],
  ["alternative database choices for ADR", ["data-systems", "project-architecture"], ["platforms"]],
  [
    "design an authenticated API",
    ["project-architecture", "assurance"],
    ["project-design", "design-system"],
  ],
  ["author asks about hotfix delivery", ["delivery"], ["assurance", "diagnosing-bugs", "tdd"]],
  ["motion fallback for a native screen", ["media", "platforms", "accessibility"], ["delivery"]],
  ["release a video and fix a bug", ["delivery", "media", "diagnosing-bugs", "tdd"], []],
])("keeps unrelated words out of routing for %s", (task, needed, extra) => {
  const matches = route(task);
  expect(matches).toEqual(expect.arrayContaining(needed));
  for (const name of extra) expect(matches).not.toContain(name);
});

it("keeps the combined entry and mandatory reader within the previous byte budget", () => {
  const entry = readFileSync("AGENTS.md", "utf8");
  expect(Buffer.byteLength(entry + contract())).toBeLessThanOrEqual(2884 + 7807);
});
