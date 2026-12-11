// Reads the DTCG token files under design/tokens/ into one flat list of tokens.
import { join } from "node:path";
import { readTextOrUndefined, walkFiles } from "./files.mjs";

export const TOKENS_DIR = "design/tokens";

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const childKeys = (node) => Object.keys(node).filter((key) => !key.startsWith("$"));
const JSON_FIX = "Fix the file so it holds one JSON object of token groups.";

function parseFile(root, file) {
  try {
    const tree = JSON.parse(readTextOrUndefined(join(root, file)) ?? "");
    if (isObject(tree)) return { document: { file, tree } };
    const message = "the top level is not a JSON object of token groups.";
    return { finding: { file, rule: "token-json", message, fix: JSON_FIX } };
  } catch (error) {
    const message = `not valid JSON: ${error.message}.`;
    return { finding: { file, rule: "token-json", message, fix: JSON_FIX } };
  }
}

/** Every `*.json` under design/tokens/, parsed, in path order; findings for files that cannot be read. */
export function readTokenFiles(root) {
  const files = walkFiles(root, { start: TOKENS_DIR }).filter((file) => file.endsWith(".json"));
  if (files.length === 0) {
    const message = "no token files (*.json) found.";
    const fix = `Add the design tokens to ${TOKENS_DIR}/tokens.json.`;
    return { documents: [], findings: [{ file: TOKENS_DIR, rule: "token-json", message, fix }] };
  }
  const parsed = files.map((file) => parseFile(root, file));
  return {
    documents: parsed.filter((entry) => entry.document).map((entry) => entry.document),
    findings: parsed.filter((entry) => entry.finding).map((entry) => entry.finding),
  };
}

/** A token is an object with `$value`, or one with `$type` and no children (its `$value` is missing). */
const isToken = (node) =>
  "$value" in node || (node.$type !== undefined && childKeys(node).length === 0);

function addToken(found, token) {
  const first = found.tokens.get(token.path);
  if (first === undefined) {
    found.tokens.set(token.path, token);
    return;
  }
  const message = `"${token.path}" is defined twice: in ${first.file} and in ${token.file}.`;
  const fix = "Keep one definition; rename or delete the other.";
  found.findings.push({ file: token.file, rule: "token-name", message, fix });
}

function walk(node, context, found) {
  for (const key of childKeys(node)) {
    const segments = [...context.segments, key];
    const path = segments.join(".");
    const child = node[key];
    if (!isObject(child)) {
      const message = `"${path}" is neither a token (an object with "$value") nor a group.`;
      const fix = 'Write it as { "$value": ..., "$type": ... } or as a group of tokens.';
      found.findings.push({ file: context.file, rule: "token-value", message, fix });
      continue;
    }
    const type = child.$type ?? context.type;
    if (isToken(child)) addToken(found, { path, segments, file: context.file, type, node: child });
    else walk(child, { ...context, segments, type }, found);
  }
}

/** The tokens of all documents by path (first definition wins), with `$type` inherited from groups. */
export function collectTokens(documents) {
  const found = { tokens: new Map(), findings: [] };
  for (const { file, tree } of documents)
    walk(tree, { file, segments: [], type: undefined }, found);
  return found;
}
