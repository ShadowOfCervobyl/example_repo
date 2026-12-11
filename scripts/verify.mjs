#!/usr/bin/env node
// Runs every fast check in sequence and keeps going after a failure. Prints one summary line per
// check (PASS or FAIL, seconds), then the output of the failing checks; exits 1 if any failed.
// `--full` adds integration tests, e2e and the production build.
import { spawnSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { runIfEntry, usageError } from "./lib/cli.mjs";

const USAGE = "node scripts/verify.mjs [--full]";
const npmScript = (script, args = []) => ({ script, args });

/** The checks `npm run verify` runs, in order: each is an npm script. */
export const FAST_CHECKS = [
  "lint",
  "typecheck",
  "format:check",
  "test:coverage",
  "check:docs",
  "check:tests",
  "check:ui",
  "tokens:check",
  "deadcode",
  "gitleaks",
].map((script) => npmScript(script));

/** `npm run verify:full`: the fast checks, then integration tests, e2e and the build. */
export const FULL_CHECKS = [
  ...FAST_CHECKS,
  npmScript("test:integration"),
  // Passes while no e2e spec exists; drop the flag once specs exist.
  npmScript("test:e2e", ["--pass-with-no-tests"]),
  npmScript("build"),
];

/** node + npm's own CLI when run by npm (no shell needed on any OS), else `npm` from PATH. */
function npmCommand(env) {
  return env.npm_execpath ? [process.execPath, env.npm_execpath] : ["npm"];
}

/** Runs `npm run --silent <script> [-- args]`; returns its exit code and its interleaved output. */
export function runScript({ script, args = [] }, { cwd, env }) {
  const dir = mkdtempSync(join(tmpdir(), "verify-"));
  const file = join(dir, "output.txt");
  const fd = openSync(file, "w");
  try {
    const [command, ...prefix] = npmCommand(env);
    const extra = args.length > 0 ? ["--", ...args] : [];
    const argv = [...prefix, "run", "--silent", script, ...extra];
    const result = spawnSync(command, argv, { cwd, env, stdio: ["ignore", fd, fd] });
    const output = readFileSync(file, "utf8");
    if (result.error) return { code: 1, output: `${output}${result.error.message}\n` };
    return { code: result.status ?? 1, output };
  } finally {
    closeSync(fd);
    rmSync(dir, { recursive: true, force: true });
  }
}

function closingLine(checks, failed) {
  if (failed.length === 0) return `verify: ok (${checks.length} checks)`;
  const names = failed.map((result) => result.check.script).join(", ");
  return `verify: ${failed.length} of ${checks.length} checks failed: ${names}`;
}

/** Runs `checks` with `run(check) -> { code, output }`; writes the report; returns the exit code. */
export function verify({ checks, run, write, now = () => performance.now() }) {
  const results = [];
  for (const check of checks) {
    const start = now();
    const { code, output } = run(check);
    const seconds = ((now() - start) / 1000).toFixed(1);
    results.push({ check, code, output });
    write(`${code === 0 ? "PASS" : "FAIL"} ${check.script} ${seconds}s\n`);
  }
  const failed = results.filter((result) => result.code !== 0);
  for (const { check, code, output } of failed) {
    write(`\n--- ${check.script} (exit ${code}) ---\n${output.trimEnd() || "(no output)"}\n`);
  }
  write(`\n${closingLine(checks, failed)}\n`);
  return failed.length === 0 ? 0 : 1;
}

export async function main(argv, io) {
  const full = argv.length === 1 && argv[0] === "--full";
  if (argv.length > 0 && !full) {
    return usageError(io.stderr, USAGE, `Unknown arguments: ${argv.join(" ")}`);
  }
  return verify({
    checks: full ? FULL_CHECKS : FAST_CHECKS,
    run: (check) => runScript(check, { cwd: io.cwd, env: io.env }),
    write: (text) => io.stdout.write(text),
  });
}

await runIfEntry(import.meta.url, main);
