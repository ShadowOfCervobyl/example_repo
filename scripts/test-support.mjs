// Shared helpers for scripts/*.test.mjs: temp trees, temp git repos and CLI runs.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, vi } from "vitest";

const SCRIPTS_DIR = dirname(fileURLToPath(import.meta.url));
const roots = new Set();
// Git for Windows recognizes /dev/null. Node's Windows device path is invalid in git config.
const emptyGitConfig = "/dev/null";

/** One CLI line per finding: `<file>[:<line>] <rule>: <message> Fix: <fix>`. */
export const FINDING_LINE = /^(\S+?)(?::(\d+))? ([a-z0-9-]+): (.+) Fix: (.+)$/;

/** Writes `files` (relative path -> content) under `root`, creating folders. */
export function writeTree(root, files) {
  for (const [relative, content] of Object.entries(files)) {
    const target = join(root, relative);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return root;
}

/** Creates a temp directory holding `files`. removeTrees() deletes it. */
export function makeTree(files = {}) {
  const root = mkdtempSync(join(tmpdir(), "scripts-test-"));
  roots.add(root);
  return writeTree(root, files);
}

export function removeTrees() {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
  roots.clear();
}

export function readText(root, relative) {
  return readFileSync(join(root, relative), "utf8");
}

/** Creates the symlink `root/linkPath` pointing at `target` (relative to the link). */
export function makeSymlink(root, linkPath, target) {
  mkdirSync(dirname(join(root, linkPath)), { recursive: true });
  symlinkSync(target, join(root, linkPath), "dir");
}

/** Variables a test must not inherit: git hook state (GIT_INDEX_FILE, ...) and check settings. */
const isLeaky = (key) => key.startsWith("GIT_") || key.startsWith("CHECK_");

/** process.env without leaky variables and without user or system git config (which may sign commits). */
export function cleanEnv(extra = {}) {
  const entries = Object.entries(process.env).filter(([key]) => !isLeaky(key));
  return {
    ...Object.fromEntries(entries),
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: emptyGitConfig,
    ...extra,
  };
}

/** Applies cleanEnv() to this test worker, so scripts called in-process see it too. */
export function isolateEnv() {
  for (const key of Object.keys(process.env)) {
    if (isLeaky(key)) vi.stubEnv(key, undefined);
  }
  vi.stubEnv("GIT_CONFIG_NOSYSTEM", "1");
  vi.stubEnv("GIT_CONFIG_GLOBAL", emptyGitConfig);
}

export function git(root, ...args) {
  const options = {
    cwd: root,
    env: cleanEnv(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  };
  return execFileSync("git", args, options).trim();
}

/** A temp git repo on branch `main` holding `files`, not yet committed. */
export function initRepo(files = {}) {
  const root = makeTree(files);
  git(root, "init", "-q", "-b", "main");
  git(root, "config", "user.name", "Test");
  git(root, "config", "user.email", "test@example.com");
  git(root, "config", "commit.gpgsign", "false");
  return root;
}

/** Stages everything and commits it (empty commits allowed); returns the full SHA. */
export function commitAll(root, message) {
  git(root, "add", "-A");
  git(root, "commit", "-q", "--allow-empty", "-m", message);
  return git(root, "rev-parse", "HEAD");
}

/** Runs `node scripts/<script> ...args` in `cwd`. */
export function runCli(script, args, { cwd, env = {} }) {
  const result = spawnSync(process.execPath, [join(SCRIPTS_DIR, script), ...args], {
    cwd,
    env: cleanEnv(env),
    encoding: "utf8",
  });
  return { code: result.status, stdout: result.stdout, stderr: result.stderr };
}

/** Calls an exported main(argv, io) with captured output. */
export async function runMain(main, argv, { cwd, env = {} }) {
  const out = { stdout: "", stderr: "" };
  const writer = (stream) => ({
    write: (text) => {
      out[stream] += String(text);
      return true;
    },
  });
  const io = { cwd, env: cleanEnv(env), stdout: writer("stdout"), stderr: writer("stderr") };
  const code = await main(argv, io);
  return { code, stdout: out.stdout, stderr: out.stderr };
}

export function outputLines(text) {
  return text.split("\n").filter((line) => line.trim() !== "");
}

export function lastLine(text) {
  return outputLines(text).at(-1);
}

/** Every finding has a file, a kebab-case rule, a message, a fix and, if set, a 1-based line. */
export function expectWellFormed(findings) {
  expect(Array.isArray(findings)).toBe(true);
  for (const finding of findings) {
    expect(finding.file, JSON.stringify(finding)).toMatch(/\S/);
    expect(finding.rule, JSON.stringify(finding)).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(finding.message, JSON.stringify(finding)).toMatch(/\S/);
    expect(finding.fix, JSON.stringify(finding)).toMatch(/\S/);
    if (finding.line !== undefined)
      expect(Number.isInteger(finding.line) && finding.line > 0).toBe(true);
  }
  return findings;
}

/** Findings with the given rule. */
export function byRule(findings, rule) {
  return findings.filter((finding) => finding.rule === rule);
}
