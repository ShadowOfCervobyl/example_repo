#!/usr/bin/env node
// Builds src/styles/tokens.css and src/styles/tokens.ts from the DTCG files in design/tokens/.
// `--check` builds in memory and reports generated files that are missing or differ.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { readTextOrUndefined } from "./lib/files.mjs";
import { cssNames, renderCss, renderTs } from "./lib/token-output.mjs";
import { resolveReferences } from "./lib/token-refs.mjs";
import { collectTokens, readTokenFiles } from "./lib/token-tree.mjs";
import { validateTokens } from "./lib/token-values.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/build-tokens.mjs [--check]";
const CSS_FILE = "src/styles/tokens.css";
const TS_FILE = "src/styles/tokens.ts";

/** The generated files as [path, text] pairs, or the findings that stop the build. */
function generate(root) {
  const read = readTokenFiles(root);
  const { tokens, findings: structure } = collectTokens(read.documents);
  const invalid = validateTokens(tokens);
  const { values, findings: references } = resolveReferences(tokens);
  const { names, findings: naming } = cssNames(tokens);
  const findings = [...read.findings, ...structure, ...invalid, ...references, ...naming];
  if (findings.length > 0) return { findings };
  const outputs = [
    [CSS_FILE, renderCss(tokens, names)],
    [TS_FILE, renderTs(tokens, values)],
  ];
  return { findings, outputs };
}

function driftFindings(root, outputs) {
  return outputs
    .filter(([file, text]) => readTextOrUndefined(join(root, file)) !== text)
    .map(([file]) => ({
      file,
      rule: "tokens-drift",
      message:
        readTextOrUndefined(join(root, file)) === undefined
          ? "the generated file is missing."
          : "the generated file differs from what design/tokens/ produces.",
      fix: "Run `npm run tokens:build` and commit the result; change tokens in design/tokens/, never in the generated files.",
    }));
}

function writeOutputs(root, outputs) {
  for (const [file, text] of outputs) {
    if (readTextOrUndefined(join(root, file)) === text) continue;
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
}

/** Builds (or, with `check`, verifies) the generated token files; returns the findings. */
export function buildTokens({ root = process.cwd(), check = false } = {}) {
  const { findings, outputs } = generate(root);
  if (findings.length > 0) return sortFindings(findings);
  if (check) return driftFindings(root, outputs);
  writeOutputs(root, outputs);
  return [];
}

export async function main(argv, io) {
  const check = argv.length === 1 && argv[0] === "--check";
  if (argv.length > 0 && !check)
    return usageError(io.stderr, USAGE, `unknown arguments: ${argv.join(" ")}`);
  return report(NAME, buildTokens({ root: io.cwd, check }), io.stdout);
}

await runIfEntry(import.meta.url, main);
