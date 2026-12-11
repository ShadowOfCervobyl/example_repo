#!/usr/bin/env node
// Checks the Markdown docs and the agent entry files: sizes, pointers, repo paths, npm scripts,
// links, skills, file names, the Definition of done list and home paths. See scripts/README.md.
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { dodFindings } from "./lib/doc-dod.mjs";
import { entrySizeFindings, pointerFindings } from "./lib/doc-entry.mjs";
import { markdownFindings, packageFindings, refContext } from "./lib/doc-refs.mjs";
import { skillFindings, skillLinkFindings } from "./lib/doc-skills.mjs";
import { walkFiles } from "./lib/files.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/check-docs.mjs [--gate=product]";
const SKIPPED = ["node_modules", ".git", ".next", "coverage", "playwright-report", "test-results"];

/** Every finding for the docs under `root`; `gate: "product"` also flags open TODO(phase-0) markers. */
export function checkDocs({ root = process.cwd(), gate } = {}) {
  const context = refContext(root, gate);
  const markdown = walkFiles(root, { skip: SKIPPED }).filter((file) => file.endsWith(".md"));
  return sortFindings([
    ...entrySizeFindings(root),
    ...pointerFindings(root),
    ...skillFindings(root),
    ...skillLinkFindings(root),
    ...dodFindings(root),
    ...packageFindings(context),
    ...markdown.flatMap((file) => markdownFindings(context, file)),
  ]);
}

export async function main(argv, io) {
  const known = argv.length === 0 || (argv.length === 1 && argv[0] === "--gate=product");
  if (!known) return usageError(io.stderr, USAGE, `Unknown arguments: ${argv.join(" ")}`);
  const gate = argv.length === 1 ? "product" : undefined;
  return report(NAME, checkDocs({ root: io.cwd, gate }), io.stdout);
}

await runIfEntry(import.meta.url, main);
