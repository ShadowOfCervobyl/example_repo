// @vitest-environment node
import { expect, it } from "vitest";
import { initRepo, commitAll, removeTrees, runCli } from "./test-support.mjs";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { contract, resolveSkills } from "./repo-skills.mjs";

function fixture(onTestFinished, committed = true) {
  const cwd = initRepo();
  onTestFinished(removeTrees);
  for (const path of [
    ...resolveSkills([]).map((skill) => skill.path),
    "docs/memory",
    "docs/workflow.md",
    "docs/development-plan.md",
    "tech/decisions",
  ])
    cpSync(path, join(cwd, path), { recursive: true });
  if (committed) commitAll(cwd, "init");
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
  const close = run(token);
  expect(close.code).toBe(0);
  expect(JSON.parse(close.stdout).workflow).toContain("## Read-only close");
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
  const { cwd, run } = fixture(onTestFinished, false);
  const start = run("--start");
  expect(start.code).toBe(0);
  expect(start.stdout).toContain("node scripts/repo-skills.mjs --close=");
  expect(start.stdout).toContain("adr-002-styling-approach.md");
  expect(start.stdout).toContain(contract());
  expect(run(start.stdout.match(/--close=\w+/)[0]).code).toBe(0);
  rmSync(join(cwd, ".agents/skills/gam/SKILL.md"));
  expect(JSON.parse(run("--start").stderr)).toMatchObject({ revision: null, missing: ["gam"] });
});

it("blocks unchanged read-only close on exact copies and preserves both paths", ({
  onTestFinished,
}) => {
  const { cwd, run } = fixture(onTestFinished);
  const original = join(cwd, "entry.test.mjs");
  const duplicate = join(cwd, "entry.test 2.mjs");
  writeFileSync(original, "same bytes");
  commitAll(cwd, "add source");
  cpSync(original, duplicate);
  const token = run("--start").stdout.match(/--close=\w+/)[0];
  const result = run(token);
  expect(result.code).toBe(1);
  expect(JSON.parse(result.stdout)).toMatchObject({
    unchanged: true,
    hygiene: { duplicates: [["entry.test 2.mjs", "entry.test.mjs"]] },
  });
  expect(readFileSync(duplicate, "utf8")).toBe("same bytes");
  writeFileSync(duplicate, "other data");
  expect(run(token).code).toBe(0);
});

it("checks ignored residue and the staged tree even when working files differ", ({
  onTestFinished,
}) => {
  const { cwd, run } = fixture(onTestFinished);
  writeFileSync(join(cwd, ".gitignore"), "*.log\n");
  writeFileSync(join(cwd, "notes.log"), "private payload");
  const result = run("--hygiene");
  expect(result.code).toBe(1);
  expect(result.stdout).toContain("notes.log");
  expect(result.stdout).not.toContain("private payload");
  rmSync(join(cwd, "notes.log"));
  for (const name of ["first", "second"]) writeFileSync(join(cwd, name), "identical");
  commitAll(cwd, "two copies");
  writeFileSync(join(cwd, "second"), "different");
  expect(run("--hygiene").code).toBe(1);
  commitAll(cwd, "resolve duplicates");
  expect(run("--hygiene").code).toBe(0);
});

it("reports ignored Finder artifacts but leaves dependency outputs alone", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  writeFileSync(join(cwd, ".gitignore"), ".DS_Store\n._*\nnode_modules/\n");
  for (const name of [".DS_Store", "._notes"]) writeFileSync(join(cwd, name), name);
  mkdirSync(join(cwd, "node_modules"));
  writeFileSync(join(cwd, "node_modules", "debug.log"), "build output");
  const result = run("--hygiene");
  expect(result.code).toBe(1);
  expect(JSON.parse(result.stdout).artifacts.sort()).toEqual([".DS_Store", "._notes"]);
});

it("keeps the approved baseline independent of skill snapshot refresh", ({ onTestFinished }) => {
  const { cwd, run } = fixture(onTestFinished);
  const guard = "scripts/ci/gam_guard.py";
  cpSync(guard, join(cwd, guard));
  commitAll(cwd, "install policy");
  mkdirSync(join(cwd, ".agents/skills/project-sample"));
  const project = join(cwd, ".agents/skills/project-sample/SKILL.md");
  writeFileSync(
    project,
    "---\nname: project-sample\ndescription: Check a local choice.\n---\n# Project\nA local choice.",
  );
  expect(run("--sync").code).toBe(0);
  expect(run("--start", "--skill=project-sample").stdout).toContain("A local choice.");
  const baseline = readFileSync(join(cwd, "docs/skills-lock.json"), "utf8");
  writeFileSync(join(cwd, guard), "# proposed replacement");
  writeFileSync(join(cwd, ".agents/skills/gam/SKILL.md"), "---\nname: gam\n---\n# proposed rules");
  for (const arg of ["--start", "--sync", "--check", "--brief", "--close=invalid"]) {
    const result = run(arg);
    expect(result.code).toBe(1);
    expect(result.stderr).toContain("User approval required");
    expect(result.stdout).toBe("");
  }
  expect(readFileSync(join(cwd, "docs/skills-lock.json"), "utf8")).toBe(baseline);
}, 20000);
