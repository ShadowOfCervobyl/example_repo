// @vitest-environment node
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { main, scanSecrets } from "./gitleaks-local.mjs";
import { walkFiles } from "./lib/files.mjs";
import {
  FINDING_LINE,
  commitAll,
  expectWellFormed,
  initRepo,
  isolateEnv,
  lastLine,
  makeTree,
  outputLines,
  removeTrees,
  runCli,
  runMain,
  writeTree,
} from "./test-support.mjs";

beforeAll(isolateEnv);
afterAll(() => {
  vi.unstubAllEnvs();
  removeTrees();
});

const SHA = "0123456789abcdef0123456789abcdef01234567";
const GIT_LEAK = {
  File: "src/app.ts",
  StartLine: 3,
  RuleID: "generic-api-key",
  Commit: SHA,
  Fingerprint: `${SHA}:src/app.ts:generic-api-key:3`,
  Secret: "REDACTED",
};
const DIR_LEAK = { ...GIT_LEAK, Commit: "", Fingerprint: "src/app.ts:generic-api-key:3" };
const INSTALL_HINTS = [
  "brew install gitleaks",
  "go install github.com/zricethezav/gitleaks/v8@latest",
  "https://github.com/gitleaks/gitleaks/releases",
];

/** A committed repo with an ignored file, an untracked file, a link and a deleted tracked file. */
function repo() {
  const root = initRepo({
    ".gitignore": ".env.local\n",
    ".env.local": "TOKEN=local-only\n",
    "src/app.ts": "export const a = 1;\n",
    "src/gone.ts": "export const gone = 1;\n",
  });
  commitAll(root, "init");
  rmSync(join(root, "src/gone.ts"));
  writeTree(root, { "notes/draft.md": "draft\n" });
  symlinkSync("src", join(root, "src-link"));
  return root;
}

/**
 * A stand-in for gitleaks: records each call (and the files a dir scan sees), writes
 * `reports[mode]` (default `[]`, null for none) to the report path, returns `results[mode]`.
 */
function fakeRun({ reports = {}, results = {} } = {}) {
  const calls = [];
  const run = (command, args, options) => {
    const mode = args[0];
    const seen = mode === "dir" ? walkFiles(options.cwd) : [];
    const linkCopied = mode === "dir" && existsSync(join(options.cwd, "src-link"));
    calls.push({ command, args, options, seen, linkCopied });
    const report = reports[mode] === undefined ? [] : reports[mode];
    const reportPath = args[args.indexOf("--report-path") + 1];
    if (report !== null) writeFileSync(reportPath, JSON.stringify(report));
    return results[mode] ?? { status: 0, stdout: "", stderr: "" };
  };
  return { run, calls };
}

describe("scanSecrets", () => {
  it("scans the git history, then a copy of the working tree, with redacted JSON reports", () => {
    const root = repo();
    const { run, calls } = fakeRun();
    expect(scanSecrets({ root, run })).toEqual({ findings: [] });
    expect(calls.map((call) => [call.command, call.args[0]])).toEqual([
      ["gitleaks", "git"],
      ["gitleaks", "dir"],
    ]);
    for (const { args } of calls) {
      expect(args).toEqual(expect.arrayContaining(["--redact", "--report-format", "json"]));
    }
    expect(calls[0].options.cwd).toBe(realpathSync(root));
    expect(calls[1].options.cwd).not.toBe(realpathSync(root));
  });

  it("copies tracked and unignored files only, then removes the copy", () => {
    const { run, calls } = fakeRun();
    scanSecrets({ root: repo(), run });
    expect(calls[1].seen).toEqual([".gitignore", "notes/draft.md", "src/app.ts"]);
    expect(calls[1].linkCopied).toBe(false);
    expect(existsSync(calls[1].options.cwd)).toBe(false);
  });

  it("turns each leak into a finding that names the place and the fingerprint", () => {
    const { run } = fakeRun({ reports: { git: [GIT_LEAK], dir: [DIR_LEAK] } });
    const { findings } = scanSecrets({ root: repo(), run });
    expectWellFormed(findings);
    expect(findings).toMatchObject([
      { file: "src/app.ts", line: 3, rule: "secret" },
      { file: "src/app.ts", line: 3, rule: "secret" },
    ]);
    expect(findings[0].message).toContain("generic-api-key");
    expect(findings[0].message).toContain(SHA.slice(0, 7));
    expect(findings[0].fix).toContain(GIT_LEAK.Fingerprint);
    expect(findings[1].message).toContain("working tree");
    expect(findings[1].fix).toContain(".gitleaksignore");
    expect(findings[1].fix).toContain(DIR_LEAK.Fingerprint);
  });

  it("adds an ignore entry only with the user's yes, at the root, with a reason", () => {
    const { run } = fakeRun({ reports: { git: [GIT_LEAK], dir: [DIR_LEAK] } });
    const { findings } = scanSecrets({ root: repo(), run });
    expect(findings).toHaveLength(2);
    for (const { fix } of findings) {
      expect(fix).toContain("show the user this finding");
      expect(fix).toContain("with their yes");
      expect(fix).toContain(".gitleaksignore at the repository root");
      expect(fix).toContain("give the reason in the commit message");
    }
  });

  it("fails with install hints when gitleaks is not installed", () => {
    const missing = Object.assign(new Error("spawnSync gitleaks ENOENT"), { code: "ENOENT" });
    const { run, calls } = fakeRun({ results: { git: { error: missing } } });
    const { problem } = scanSecrets({ root: repo(), run });
    for (const hint of INSTALL_HINTS) expect(problem).toContain(hint);
    expect(calls).toHaveLength(1);
  });

  it.each([
    [
      "exits non-zero",
      { git: { status: 1, stdout: "", stderr: "FTL bad config\n" } },
      "bad config",
    ],
    [
      "logs an error",
      { dir: { status: 0, stdout: "", stderr: "ERR cannot read\n" } },
      "cannot read",
    ],
    ["cannot start", { git: { error: new Error("spawn EACCES") } }, "EACCES"],
  ])("fails when gitleaks %s", (_case, results, text) => {
    const { run, calls } = fakeRun({ results });
    expect(scanSecrets({ root: repo(), run }).problem).toContain(text);
    const copy = calls.find((call) => call.args[0] === "dir");
    if (copy) expect(existsSync(copy.options.cwd)).toBe(false);
  });

  it("fails when gitleaks writes no readable report", () => {
    const { run } = fakeRun({ reports: { git: null } });
    expect(scanSecrets({ root: repo(), run }).problem).toMatch(/report/);
  });

  it("fails outside a git repository without running gitleaks", () => {
    const { run, calls } = fakeRun();
    expect(scanSecrets({ root: makeTree({ "a.txt": "a\n" }), run }).problem).toMatch(/git repo/);
    expect(calls).toEqual([]);
  });
});

/**
 * PATH with node and git only, plus a fake gitleaks when `leaks` is given. The fake writes `leaks`
 * as the git report and `[]` as the dir report, prints nothing and exits with `exitCode`.
 */
function pathFor(leaks, { exitCode = 0 } = {}) {
  const dirs = [dirname(process.execPath), execFileSync("git", ["--exec-path"]).toString().trim()];
  if (leaks === undefined) return { PATH: dirs.join(delimiter) };
  const bin = makeTree({
    gitleaks: [
      "#!/usr/bin/env node",
      "const args = process.argv.slice(2);",
      'const report = args[args.indexOf("--report-path") + 1];',
      `const leaks = { git: ${JSON.stringify(JSON.stringify(leaks))}, dir: "[]" };`,
      'require("node:fs").writeFileSync(report, leaks[args[0]]);',
      `process.exitCode = ${exitCode};`,
      "",
    ].join("\n"),
  });
  chmodSync(join(bin, "gitleaks"), 0o755);
  return { PATH: [bin, ...dirs].join(delimiter) };
}

describe("main", () => {
  it("prints ok and returns 0 when nothing leaks", async () => {
    const result = await runMain(main, [], { cwd: repo(), env: pathFor([]) });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("gitleaks-local: ok");
  });

  it("prints one line per leak and the count, and returns 1", async () => {
    const result = await runMain(main, [], { cwd: repo(), env: pathFor([GIT_LEAK]) });
    expect(result.code).toBe(1);
    const lines = outputLines(result.stdout);
    expect(lines[0]).toMatch(FINDING_LINE);
    expect(lines[0].startsWith("src/app.ts:3 secret: ")).toBe(true);
    expect(lastLine(result.stdout)).toBe("gitleaks-local: 1 finding(s)");
  });

  it("returns 2 with install hints when gitleaks is missing", async () => {
    const result = await runMain(main, [], { cwd: repo(), env: pathFor(undefined) });
    expect(result.code).toBe(2);
    for (const hint of INSTALL_HINTS) expect(result.stderr).toContain(hint);
  });

  it("returns 2 when gitleaks exits non-zero and prints nothing", async () => {
    const result = await runMain(main, [], { cwd: repo(), env: pathFor([], { exitCode: 1 }) });
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("failed (exit 1)");
  });

  it("returns 2 with usage for an argument", async () => {
    const result = await runMain(main, ["--all"], { cwd: repo(), env: pathFor([]) });
    expect(result.code).toBe(2);
    expect(result.stderr).toMatch(/usage/i);
  });
});

describe("CLI", () => {
  it("exits 0 with the summary line when nothing leaks", () => {
    const result = runCli("gitleaks-local.mjs", [], { cwd: repo(), env: pathFor([]) });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("gitleaks-local: ok");
  });
});
