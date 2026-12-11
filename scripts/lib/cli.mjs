// Command-line plumbing shared by the check scripts: finding lines, the summary, usage errors.
import { realpathSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** One line per finding: `<file>[:<line>] <rule>: <message> Fix: <fix>`. */
export function formatFinding({ file, line, rule, message, fix }) {
  const place = line === undefined ? file : `${file}:${line}`;
  return `${place} ${rule}: ${message} Fix: ${fix}`;
}

/** Findings ordered by file (code-point order), then line; line-less findings first. Stable. */
export function sortFindings(findings) {
  const byFile = (a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0);
  return [...findings].sort((a, b) => byFile(a, b) || (a.line ?? 0) - (b.line ?? 0));
}

/** Prints every finding and the summary line; returns the exit code (0 clean, 1 findings). */
export function report(name, findings, stdout) {
  for (const finding of findings) stdout.write(`${formatFinding(finding)}\n`);
  if (findings.length === 0) {
    stdout.write(`${name}: ok\n`);
    return 0;
  }
  stdout.write(`${name}: ${findings.length} finding(s)\n`);
  return 1;
}

/** Prints a usage error to stderr; returns exit code 2. */
export function usageError(stderr, usage, problem) {
  stderr.write(`${problem}\nUsage: ${usage}\n`);
  return 2;
}

/** The check's name: its script file name without `.mjs`. */
export function checkName(moduleUrl) {
  return basename(fileURLToPath(moduleUrl), ".mjs");
}

/** True when `moduleUrl` is the script at `scriptPath` (the path node was started with). */
export function isEntry(moduleUrl, scriptPath) {
  if (!scriptPath) return false;
  try {
    return pathToFileURL(realpathSync(scriptPath)).href === moduleUrl;
  } catch {
    return false;
  }
}

/** Runs `main` with the process arguments and streams when the module is the entry script. */
export async function runIfEntry(moduleUrl, main, proc = process) {
  if (!isEntry(moduleUrl, proc.argv[1])) return;
  const io = { cwd: proc.cwd(), env: proc.env, stdout: proc.stdout, stderr: proc.stderr };
  proc.exitCode = await main(proc.argv.slice(2), io);
}
