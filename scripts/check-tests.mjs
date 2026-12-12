#!/usr/bin/env node
// Checks that tests are not weakened against the base branch: no deleted test, no marker that skips,
// focuses or inverts a test, no lowered coverage threshold.
// Usage: node scripts/check-tests.mjs [--base <ref>]
import { existsSync } from "node:fs";
import { join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { readTextOrUndefined } from "./lib/files.mjs";
import { git, gitError, listFiles, topLevel, tryGit } from "./lib/git.mjs";
import { stripComments } from "./lib/source.mjs";

const NAME = checkName(import.meta.url);
const USAGE =
  "node scripts/check-tests.mjs [--base <ref>]   (default: $CHECK_TESTS_BASE, else origin/staging)";
const DEFAULT_BASE = "origin/staging";
const CODE = /\.[cm]?[jt]sx?$/;
const TEST_NAME = /\.(?:test|spec)\.[^/]+$/;
const MODULE_IMPORT = /\b(?:from|import|require)\s*\(?\s*["'`]@\/modules\/([^/"'`]+)/g;
const VITEST_CONFIG = /^vitest\.config\.[cm]?[jt]s$/;
const METRICS = ["lines", "branches", "functions", "statements"];
const METRIC_VALUE = /\b(lines|branches|functions|statements)\s*:\s*(\d+(?:\.\d+)?)/g;

/** An `it`, `test` or `describe` chain up to the dot before its last member, as in `test.describe.`. */
const CHAIN = String.raw`(?<![\w$.])(?:it|test|describe)(?:\s*\.\s*[A-Za-z_$][\w$]*(?:\s*\([^()]*\))?)*?\s*\.\s*`;
const LITERAL = String.raw`(?:!\s*)*(?:true|false|null|undefined|-?\d[\w.]*|"[^"\n]*"|'[^'\n]*')`;
/** `.name(` anywhere, or `.name` followed by more chain on an `it`, `test` or `describe` chain. */
const member = (names) =>
  new RegExp(String.raw`\.\s*(?:${names})\s*\(|${CHAIN}(?:${names})\b(?=\s*\.)`, "g");
const SKIPS = "skips tests, so part of the suite does not run";
const MARKERS = [
  { pattern: member("skip|todo|fixme"), effect: SKIPS },
  { pattern: member("only"), effect: "focuses tests, so the rest of the suite does not run" },
  {
    pattern: new RegExp(String.raw`${CHAIN}fails?\b(?=\s*[.(])`, "g"),
    effect: "expects a test to fail, so a broken assertion passes",
  },
  {
    pattern: new RegExp(String.raw`${CHAIN}(?:skipIf|runIf)\s*\(\s*${LITERAL}\s*\)`, "g"),
    effect: "takes a constant, not a condition, so it skips tests for good or does nothing",
  },
  { pattern: /(?<![\w$.])(?:skip|xit|xdescribe|xtest)\s*\(/g, effect: SKIPS },
];
const MARKER_FIX =
  "Remove the marker (`.skip`, `.only`, `.todo`, `.fixme`, `.fails`, `.fail`, the test-context " +
  "`skip()` or the `x` prefix) and make the test pass; `.skipIf` and `.runIf` take a real " +
  'condition, such as `process.platform === "win32"`.';
const DELETED_MESSAGE =
  "this test existed at the merge-base and is gone, and neither a code file with its name nor " +
  "every `@/modules/<name>` it imports was deleted with it (a renamed module is not deleted).";
const DELETED_FIX =
  "Restore the test (`git restore --source <base> -- <file>`). To rename it, keep it a test file " +
  "and at least half of its content, so git sees a rename; otherwise delete it only together with " +
  "the code file it is named after, or with every module it imports (`src/modules/<name>/`), " +
  "deleted and not renamed. When a module is renamed, point its tests at the new name.";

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

/**
 * What git reports between `commit` and the working tree, renames detected: the deleted paths (a
 * test renamed to a name that is not test code counts as deleted too) and the sources of renames.
 */
function changedPaths(root, commit, env) {
  const tokens = git(root, ["diff", "--name-status", "-z", "-M", commit, "--"], env).split("\0");
  const deleted = [];
  const renamed = [];
  for (let index = 0; index < tokens.length - 1;) {
    const [status, path, target] = tokens.slice(index, index + 3);
    const rename = status.startsWith("R");
    if (rename) renamed.push(path);
    if (status === "D" || (rename && isTestCode(path) && !isTestCode(target))) deleted.push(path);
    index += /^[RC]/.test(status) ? 3 : 2;
  }
  return { deleted, renamed };
}

const stem = (path) => path.replace(/\.[^/.]+$/, "");

/** The `@/modules/<name>` names a test imported at `commit`, comments ignored. */
function importedModules(root, commit, path, env) {
  const text = stripComments(git(root, ["show", `${commit}:${path}`], env), "ts");
  return new Set([...text.matchAll(MODULE_IMPORT)].map((match) => match[1]));
}

/**
 * True when the test imported at least one module and none of them stays: no file is left in its
 * folder, and git paired none of its files with a new path (a rename).
 */
function modulesGone(context, path) {
  const { root, commit, present, renamed, env } = context;
  const modules = [...importedModules(root, commit, path, env)];
  const stays = (name) =>
    [...present, ...renamed].some((file) => file.startsWith(`src/modules/${name}/`));
  return modules.length > 0 && !modules.some(stays);
}

function deletedTestFindings(context) {
  const { deleted, renamed } = changedPaths(context.root, context.commit, context.env);
  const deletedCode = new Set(
    deleted.filter((path) => CODE.test(path) && !isTestCode(path)).map(stem),
  );
  const namedAfterDeletedCode = (path) =>
    TEST_NAME.test(path) && deletedCode.has(path.replace(TEST_NAME, ""));
  return deleted
    .filter(isTestCode)
    .filter((path) => !namedAfterDeletedCode(path) && !modulesGone({ ...context, renamed }, path))
    .map((path) => ({
      file: path,
      rule: "deleted-test",
      message: DELETED_MESSAGE,
      fix: DELETED_FIX,
    }));
}

function markerFinding(file, code, match, effect) {
  const marker = match[0].replace(/\s+/g, "");
  return {
    file,
    line: code.slice(0, match.index).split("\n").length,
    rule: "skip-or-focus",
    message: `\`${marker.endsWith("(") ? `${marker})` : marker}\` ${effect}.`,
    fix: MARKER_FIX,
  };
}

function callFindings(file, text) {
  const code = stripComments(text, "ts").replace(
    /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g,
    (literal) => literal[0] + " ".repeat(literal.length - 2) + literal.at(-1),
  );
  return MARKERS.flatMap(({ pattern, effect }) =>
    [...code.matchAll(pattern)].map((match) => markerFinding(file, code, match, effect)),
  );
}

function skipFindings(root, present) {
  return present.filter(isTestCode).flatMap((file) => {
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
function thresholdsIn(source) {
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

/**
 * Findings for the git checkout that holds `root` (its top folder or any folder in it), compared
 * with merge-base(`base`, HEAD). Paths are relative to the top folder.
 */
export function checkTests({
  root: folder = process.cwd(),
  base = DEFAULT_BASE,
  env = process.env,
} = {}) {
  const root = topLevel(folder, env);
  const present = listFiles(root, env).filter((file) => existsSync(join(root, file)));
  const commit = mergeBase(root, base, env);
  const compared =
    commit === undefined
      ? [baseRefFinding(base)]
      : [
          ...deletedTestFindings({ root, commit, present, env }),
          ...thresholdFindings(root, commit, base, env),
        ];
  return sortFindings([...compared, ...skipFindings(root, present)]);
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
