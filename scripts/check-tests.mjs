#!/usr/bin/env node
// Checks that tests are not weakened against the base branch: no deleted test, no skipped or
// focused test, no lowered coverage threshold. Usage: node scripts/check-tests.mjs [--base <ref>]
import { join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { readTextOrUndefined } from "./lib/files.mjs";
import { git, gitError, tryGit } from "./lib/git.mjs";
import { stripComments } from "./lib/source.mjs";

const NAME = checkName(import.meta.url);
const USAGE =
  "node scripts/check-tests.mjs [--base <ref>]   (default: $CHECK_TESTS_BASE, else origin/staging)";
const DEFAULT_BASE = "origin/staging";
const CODE = /\.[cm]?[jt]sx?$/;
const TEST_NAME = /\.(?:test|spec)\.[^/]+$/;
const BANNED_CALL = /(?:\.(?:skip|todo|only|fixme)|(?<![\w$.])(?:xit|xdescribe|xtest))\s*\(/g;
const VITEST_CONFIG = /^vitest\.config\.[cm]?[jt]s$/;
const METRICS = ["lines", "branches", "functions", "statements"];
const METRIC_VALUE = /\b(lines|branches|functions|statements)\s*:\s*(\d+(?:\.\d+)?)/g;

/** Test code: a JS or TS file named `*.test.*` or `*.spec.*`, or one under `tests/`. */
const isTestCode = (path) => CODE.test(path) && (TEST_NAME.test(path) || path.startsWith("tests/"));
const lines = (output) => output.split("\0").filter((path) => path !== "");

function mergeBase(root, base, env) {
  const ref = tryGit(
    root,
    ["rev-parse", "--verify", "--quiet", "--end-of-options", `${base}^{commit}`],
    env,
  );
  if (ref === undefined) return undefined;
  return tryGit(root, ["merge-base", "--end-of-options", ref.trim(), "HEAD"], env)?.trim();
}

function baseRefFinding(base) {
  return {
    file: base,
    rule: "base-ref",
    message: `cannot find "${base}" or its merge-base with HEAD, so deleted tests and coverage thresholds were not compared.`,
    fix: "Fetch the base with `git fetch origin staging`, or name another one: `npm run check:tests -- --base <ref>` (or CHECK_TESTS_BASE=<ref>).",
  };
}

/** Paths git reports as deleted between `commit` and the working tree, renames detected. */
function deletedPaths(root, commit, env) {
  const tokens = git(root, ["diff", "--name-status", "-z", "-M", commit, "--"], env).split("\0");
  const deleted = [];
  for (let index = 0; index < tokens.length - 1;) {
    const status = tokens[index];
    if (status === "D") deleted.push(tokens[index + 1]);
    index += /^[RC]/.test(status) ? 3 : 2;
  }
  return deleted;
}

const stem = (path) => path.replace(/\.[^/.]+$/, "");

function deletedTestFindings(root, commit, env) {
  const deleted = deletedPaths(root, commit, env);
  const deletedSources = new Set(deleted.filter((path) => !isTestCode(path)).map(stem));
  return deleted
    .filter((path) => isTestCode(path))
    .filter((path) => !(TEST_NAME.test(path) && deletedSources.has(path.replace(TEST_NAME, ""))))
    .map((path) => ({
      file: path,
      rule: "deleted-test",
      message: "this test existed at the merge-base and is gone, while the code it covers stays.",
      fix: "Restore the test (`git restore --source <base> -- <file>`). Move it with `git mv` when you rename it; delete it only together with the code it covers.",
    }));
}

function callFindings(file, text) {
  const findings = [];
  for (const [index, line] of stripComments(text, "ts").split("\n").entries()) {
    for (const [call] of line.matchAll(BANNED_CALL)) {
      findings.push({
        file,
        line: index + 1,
        rule: "skip-or-focus",
        message: `\`${call.replace(/\s+/g, "")}\` skips or focuses tests, so part of the suite does not run.`,
        fix: "Remove the marker (`.skip`, `.only`, `.todo`, `.fixme` or the `x` prefix) and make the test pass.",
      });
    }
  }
  return findings;
}

function skipFindings(root, env) {
  const files = lines(
    git(root, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], env),
  );
  return [...new Set(files)].filter(isTestCode).flatMap((file) => {
    const text = readTextOrUndefined(join(root, file));
    return text === undefined ? [] : callFindings(file, text);
  });
}

/** The text inside the braces that open at `open`, nested blocks blanked, positions kept. */
function topLevelBlock(text, open) {
  let depth = 0;
  let block = "";
  for (let index = open; index < text.length; index += 1) {
    const char = text[index];
    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;
    if (depth === 0) break;
    block += depth === 1 || char === "\n" ? char : " ";
  }
  return block.slice(1);
}

/** Threshold values at the top level of `thresholds: { ... }`, each with its 1-based line. */
export function thresholdsIn(source) {
  const text = stripComments(source, "ts");
  const start = /\bthresholds\s*:\s*\{/.exec(text);
  const values = new Map();
  if (start === null) return values;
  const open = start.index + start[0].length - 1;
  for (const match of topLevelBlock(text, open).matchAll(METRIC_VALUE)) {
    const line = text.slice(0, open + 1 + match.index).split("\n").length;
    if (!values.has(match[1])) values.set(match[1], { value: Number(match[2]), line });
  }
  return values;
}

function configAt(root, commit, env) {
  const name = lines(git(root, ["ls-tree", "-z", "--name-only", commit], env)).find((path) =>
    VITEST_CONFIG.test(path),
  );
  if (name === undefined) return undefined;
  return { name, thresholds: thresholdsIn(git(root, ["show", `${commit}:${name}`], env)) };
}

function thresholdFinding(metric, before, after, { file, base }) {
  const was = `${before.value} at the merge-base with ${base}`;
  const fix = `Put the ${metric} threshold back to ${before.value} or higher and add tests to cover the gap.`;
  if (after === undefined) {
    return {
      file,
      rule: "coverage-threshold",
      message: `the ${metric} coverage threshold (${was}) was removed.`,
      fix,
    };
  }
  const message = `the ${metric} coverage threshold is ${after.value}, lower than ${was}.`;
  return { file, line: after.line, rule: "coverage-threshold", message, fix };
}

function thresholdFindings(root, commit, base, env) {
  const before = configAt(root, commit, env);
  if (before === undefined) return [];
  const after = configAt(root, "HEAD", env);
  const thresholds = after?.thresholds ?? new Map();
  const where = { file: after?.name ?? before.name, base };
  return METRICS.filter((metric) => before.thresholds.has(metric))
    .filter((metric) => !(thresholds.get(metric)?.value >= before.thresholds.get(metric).value))
    .map((metric) =>
      thresholdFinding(metric, before.thresholds.get(metric), thresholds.get(metric), where),
    );
}

/** Findings for the repository at `root`, compared with merge-base(`base`, HEAD). */
export function checkTests({ root = process.cwd(), base = DEFAULT_BASE, env = process.env } = {}) {
  const commit = mergeBase(root, base, env);
  const compared =
    commit === undefined
      ? [baseRefFinding(base)]
      : [...deletedTestFindings(root, commit, env), ...thresholdFindings(root, commit, base, env)];
  return sortFindings([...compared, ...skipFindings(root, env)]);
}

function parseArgs(argv) {
  if (argv.length === 0) return {};
  const inline = /^--base=(.+)$/.exec(argv[0] ?? "");
  if (inline !== null && argv.length === 1) return { base: inline[1] };
  if (argv[0] === "--base" && argv.length === 2 && !argv[1].startsWith("-"))
    return { base: argv[1] };
  return {
    error: argv[0] === "--base" ? "--base takes one <ref>." : `bad arguments: ${argv.join(" ")}`,
  };
}

export async function main(argv, io) {
  const args = parseArgs(argv);
  if (args.error !== undefined) return usageError(io.stderr, USAGE, args.error);
  const base = args.base ?? (io.env.CHECK_TESTS_BASE || DEFAULT_BASE);
  try {
    return report(NAME, checkTests({ root: io.cwd, base, env: io.env }), io.stdout);
  } catch (error) {
    io.stderr.write(`${NAME}: ${gitError(error)}\n`);
    return 2;
  }
}

await runIfEntry(import.meta.url, main);
