#!/usr/bin/env node
// Checks the Markdown docs and the agent entry files: sizes, pointers, repo paths, npm scripts,
// links, skills, file names, the Definition of done list and home paths. See scripts/README.md.
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { dodFindings } from "./lib/doc-dod.mjs";
import { entrySizeFindings, pointerFindings } from "./lib/doc-entry.mjs";
import { markdownFindings, packageFindings, refContext } from "./lib/doc-refs.mjs";
import { skillFindings, skillLinkFindings } from "./lib/doc-skills.mjs";
import { gitError, listFiles, topLevel } from "./lib/git.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/check-docs.mjs [--gate=product]";

/** The Markdown files git lists (tracked, or untracked and not ignored) that are regular files. */
function markdownFiles(root, env) {
  return listFiles(root, env).filter(
    (file) =>
      file.endsWith(".md") && lstatSync(join(root, file), { throwIfNoEntry: false })?.isFile(),
  );
}

/**
 * Every finding for the docs in the git checkout that holds `root` (its top folder or any folder in
 * it), read from the top folder; `gate: "product"` also flags open TODO(phase-0) markers. Throws
 * when git cannot list the files.
 */
export function checkDocs({ root: folder = process.cwd(), gate, env = process.env } = {}) {
  const root = topLevel(folder, env);
  const context = refContext(root, gate);
  const markdown = markdownFiles(root, env);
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
  try {
    return report(NAME, checkDocs({ root: io.cwd, gate, env: io.env }), io.stdout);
  } catch (error) {
    io.stderr.write(`${NAME}: ${gitError(error)}\n`);
    return 2;
  }
}

await runIfEntry(import.meta.url, main);
