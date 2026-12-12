// @vitest-environment node
import { expect, it } from "vitest";
import { git, initRepo, commitAll, removeTrees, runCli } from "./test-support.mjs";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

import { join } from "node:path";
import { contract, resolveSkills } from "./repo-skills.mjs";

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
    for (const args of [["--start"], ["--sync"]]) {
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
it("compares read-only status without storing state or deleting files", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  const start = run("--start");
  expect(start.code).toBe(0);
  expect(start.stdout).toContain("adr-002-styling-approach.md");
  expect(start.stdout).toContain(
    readFileSync("docs/development-plan.md", "utf8")
      .split("## Every task")[1]
      .split("## ")[0]
      .trim(),
  );
  const token = start.stdout.match(/--close=([a-f0-9]{64})/)[0];
  expect(run(token).code).toBe(0);
  expect(JSON.parse(run(token).stdout).workflow).toContain("## Read-only close");
  const file = join(cwd, "other.txt");
  writeFileSync(file, "not ours");
  expect(run(token).code).toBe(1);
  expect(readFileSync(file, "utf8")).toBe("not ours");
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
  const start = run("--start");
  expect(start.code).toBe(0);
  expect(start.stdout).toContain("node scripts/repo-skills.mjs --close=");
  expect(start.stdout).toContain("adr-002-styling-approach.md");
  expect(start.stdout).toContain(contract());
  expect(run(start.stdout.match(/--close=\w+/)[0]).code).toBe(0);
  rmSync(join(cwd, ".agents/skills/gam/SKILL.md"));
  expect(JSON.parse(run("--start").stderr)).toMatchObject({ revision: null, missing: ["gam"] });
});
