#!/usr/bin/env node
// Scans for secrets with gitleaks: the git history, then a copy of the working tree that holds
// tracked and unignored files only (so ignored files such as .env.local stay out). Fails when
// gitleaks is missing. The command runner is injectable for tests.
import { spawnSync } from "node:child_process";
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { git, tryGit } from "./lib/git.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/gitleaks-local.mjs";
const FLAGS = ["--redact", "--no-banner", "--no-color", "--log-level", "error", "--exit-code", "0"];
const INSTALL_HINT = [
  "gitleaks is not installed. Install it, then run the check again:",
  "  macOS:   brew install gitleaks",
  "  Go:      go install github.com/zricethezav/gitleaks/v8@latest",
  "  Binary:  https://github.com/gitleaks/gitleaks/releases (put it on your PATH)",
].join("\n");

/** Runs a command and captures its output, like spawnSync. */
export function runCommand(command, args, options) {
  return spawnSync(command, args, { ...options, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function runProblem(mode, result) {
  if (result.error?.code === "ENOENT") return INSTALL_HINT;
  if (result.error) return `could not run gitleaks: ${result.error.message}`;
  const stderr = String(result.stderr ?? "").trim();
  if (result.status === 0 && stderr === "") return undefined;
  return `gitleaks ${mode} failed (exit ${result.status}): ${stderr || "no output"}`;
}

function readReport(path) {
  try {
    const leaks = JSON.parse(readFileSync(path, "utf8"));
    return Array.isArray(leaks) ? leaks : undefined;
  } catch {
    return undefined;
  }
}

function toFinding(mode, leak) {
  const line = Number.isInteger(leak.StartLine) && leak.StartLine > 0 ? leak.StartLine : undefined;
  const ignore =
    "if it is a false positive, show the user this finding and, with their yes, add " +
    `\`${leak.Fingerprint}\` to .gitleaksignore at the repository root and give the reason in ` +
    "the commit message.";
  if (mode === "git") {
    const message = `possible secret (${leak.RuleID}) committed in ${String(leak.Commit).slice(0, 7)}.`;
    const fix = `Rotate the secret, delete it and purge it from the history; ${ignore}`;
    return { file: leak.File, line, rule: "secret", message, fix };
  }
  const message = `possible secret (${leak.RuleID}) in the working tree.`;
  const fix = `Move the secret to an ignored file such as .env.local and read it from the environment; ${ignore}`;
  return { file: leak.File, line, rule: "secret", message, fix };
}

/** Runs one gitleaks mode on `cwd`: `{ findings }` or `{ problem }`. */
function scan(run, mode, { cwd, env }) {
  const reports = mkdtempSync(join(tmpdir(), "gitleaks-report-"));
  const reportPath = join(reports, "report.json");
  try {
    const args = [mode, ".", ...FLAGS, "--report-format", "json", "--report-path", reportPath];
    const problem = runProblem(mode, run("gitleaks", args, { cwd, env }));
    if (problem !== undefined) return { problem };
    const leaks = readReport(reportPath);
    if (leaks === undefined) return { problem: `gitleaks ${mode} wrote no readable report.` };
    return { findings: leaks.map((leak) => toFinding(mode, leak)) };
  } finally {
    rmSync(reports, { recursive: true, force: true });
  }
}

function isRegularFile(path) {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

/** A temp copy of the tracked and unignored regular files of the repo at `top`. */
function copyWorkingTree(top, env) {
  const copy = mkdtempSync(join(tmpdir(), "gitleaks-tree-"));
  const listed = git(top, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], env);
  for (const file of new Set(listed.split("\0").filter((name) => name !== ""))) {
    if (!isRegularFile(join(top, file))) continue;
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    copyFileSync(join(top, file), join(copy, file));
  }
  return copy;
}

/** Scans the git history and the working tree of the repo at `root`: `{ findings }` or `{ problem }`. */
export function scanSecrets({ root, env = process.env, run = runCommand }) {
  const top = tryGit(root, ["rev-parse", "--show-toplevel"], env)?.trim();
  if (top === undefined) return { problem: `${root} is not inside a git repository.` };
  const revisions = git(top, ["rev-list", "--all", "--max-count=1"], env);
  const history = revisions.trim() ? scan(run, "git", { cwd: top, env }) : { findings: [] };
  if (history.problem !== undefined) return history;
  const copy = copyWorkingTree(top, env);
  try {
    const tree = scan(run, "dir", { cwd: copy, env });
    if (tree.problem !== undefined) return tree;
    return { findings: sortFindings([...history.findings, ...tree.findings]) };
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
}

export async function main(argv, io) {
  if (argv.length > 0) return usageError(io.stderr, USAGE, `Unknown arguments: ${argv.join(" ")}`);
  const result = scanSecrets({ root: io.cwd, env: io.env });
  if (result.problem === undefined) return report(NAME, result.findings, io.stdout);
  io.stderr.write(`${NAME}: ${result.problem}\n`);
  return 2;
}

await runIfEntry(import.meta.url, main);
