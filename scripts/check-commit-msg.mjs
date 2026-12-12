#!/usr/bin/env node
// Checks commit messages: Conventional Commits subject, length, blank line before the body.
// Hook: node scripts/check-commit-msg.mjs <msg-file>   CI: node scripts/check-commit-msg.mjs --range <from>..<to>
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { checkName, report, runIfEntry, usageError } from "./lib/cli.mjs";
import { git, gitError } from "./lib/git.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/check-commit-msg.mjs <msg-file> | --range <from>..<to>";
const TYPES = [
  ...["feat", "fix", "docs", "style", "refactor", "perf"],
  ...["test", "build", "ci", "chore", "revert"],
];
const SUBJECT = new RegExp(`^(?:${TYPES.join("|")})(?:\\([a-z0-9]+(?:-[a-z0-9]+)*\\))?!?: \\S`);
/** Subjects git and GitHub write (the CI test merge is `Merge <sha> into <sha>`); no other is exempt. */
const GIT_SUBJECT =
  /^(?:Merge (?:branch |remote-tracking branch |pull request #\d+ from |tag )\S|Merge branches '[^']+'(?:, '[^']+')* and '[^']+'|Merge commit '[0-9a-f]{7,40}'(?: into \S+)?$|Merge [0-9a-f]{7,40} into [0-9a-f]{7,40}$|(?:Revert|Reapply) ".+"$)/;
const SCISSORS = /^# -+ >8 -+$/;
const MAX_SUBJECT = 72;
const FORMAT_FIX =
  `Write \`type(scope): summary\`: type is one of ${TYPES.join(", ")}; ` +
  "the scope is optional, lower-case kebab-case; no period at the end.";

/** Lines git keeps, with their line numbers: comment lines and everything below the scissors dropped. */
function messageLines(text) {
  const lines = [];
  for (const [index, line] of text.replace(/\r\n/g, "\n").split("\n").entries()) {
    if (SCISSORS.test(line)) break;
    if (!line.startsWith("#")) lines.push({ number: index + 1, text: line.trimEnd() });
  }
  return lines;
}

function subjectFindings({ number, text }, file) {
  if (GIT_SUBJECT.test(text)) return [];
  const findings = [];
  const at = { file, line: number };
  if (!SUBJECT.test(text)) {
    const message = `the subject "${text}" is not \`type(scope): summary\`.`;
    findings.push({ ...at, rule: "subject-format", message, fix: FORMAT_FIX });
  } else if (text.endsWith(".")) {
    const message = "the subject ends with a period.";
    findings.push({ ...at, rule: "subject-format", message, fix: FORMAT_FIX });
  }
  const length = [...text].length;
  if (length > MAX_SUBJECT) {
    const message = `the subject has ${length} characters; the limit is ${MAX_SUBJECT}.`;
    const fix = `Shorten the subject to ${MAX_SUBJECT} characters; put detail in the body.`;
    findings.push({ ...at, rule: "subject-length", message, fix });
  }
  return findings;
}

function bodyFindings(rest, file) {
  const [next] = rest;
  if (next === undefined || next.text === "") return [];
  const message = "the body starts on the line right under the subject.";
  const fix = "Leave the line after the subject empty, then write the body.";
  return [{ file, line: next.number, rule: "blank-line", message, fix }];
}

/** Findings for one commit message. `file` names it in the findings. */
export function checkMessage(text, { file = "COMMIT_EDITMSG" } = {}) {
  const lines = messageLines(text);
  const start = lines.findIndex((line) => line.text.trim() !== "");
  if (start === -1) {
    const fix = "Write a subject line: `type(scope): summary`.";
    return [{ file, rule: "subject-format", message: "the message is empty.", fix }];
  }
  return [...subjectFindings(lines[start], file), ...bodyFindings(lines.slice(start + 1), file)];
}

/** Findings for every commit in `range` (`<from>..<to>`), filed under each commit's short SHA. */
export function checkRange(range, { root = process.cwd(), env = process.env } = {}) {
  const args = ["log", "--reverse", "-z", "--format=%h%n%B", "--end-of-options", range, "--"];
  const log = git(root, args, env);
  return log
    .split("\0")
    .filter((entry) => entry.trim() !== "")
    .flatMap((entry) => {
      const newline = entry.indexOf("\n");
      return checkMessage(entry.slice(newline + 1), { file: entry.slice(0, newline) });
    });
}

/** Why `range` is not `<from>..<to>`: it starts with `-`, or a side of `..` or `...` is empty. */
function rangeError(range) {
  if (range.startsWith("-")) return `--range takes <from>..<to>, not an option: ${range}`;
  const sides = range.split(/\.{2,3}/);
  if (range === "" || sides.some((side) => side === ""))
    return `--range needs both sides of <from>..<to>: "${range}"`;
  return undefined;
}

function parseArgs(argv) {
  if (argv[0] === "--range") {
    if (argv.length !== 2) return { error: "--range takes one <from>..<to>." };
    const error = rangeError(argv[1]);
    return error === undefined ? { range: argv[1] } : { error };
  }
  if (argv.length === 1 && !argv[0].startsWith("-")) return { file: argv[0] };
  return { error: argv.length === 0 ? "missing <msg-file>." : `bad arguments: ${argv.join(" ")}` };
}

function findingsFor(args, io) {
  if (args.range !== undefined) return checkRange(args.range, { root: io.cwd, env: io.env });
  const text = readFileSync(resolve(io.cwd, args.file), "utf8");
  return checkMessage(text, { file: args.file });
}

export async function main(argv, io) {
  const args = parseArgs(argv);
  if (args.error !== undefined) return usageError(io.stderr, USAGE, args.error);
  try {
    return report(NAME, findingsFor(args, io), io.stdout);
  } catch (error) {
    io.stderr.write(`${NAME}: ${gitError(error)}\n`);
    return 2;
  }
}

await runIfEntry(import.meta.url, main);
