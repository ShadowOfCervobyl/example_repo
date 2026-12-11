// Rule dod: AGENTS.md, docs/definition-of-done.md and the PR template list the same 14 items.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { readTextOrUndefined } from "./files.mjs";
import { firstList, headingOf, markdownLines } from "./markdown.mjs";

const DOD_DOC = "docs/definition-of-done.md";
const TEMPLATES = [".github/pull_request_template.md", ".github/PULL_REQUEST_TEMPLATE.md"];
const ITEMS = 14;
const HEADING = /definition of done/i;
const FIX = `Keep the same ${ITEMS} items, in the same order, under a "Definition of done" heading in AGENTS.md, ${DOD_DOC} and the PR template; each item starts with its **bold title**.`;

/** The PR template in use; the lower-case name when neither exists. */
function templatePath(root) {
  return TEMPLATES.find((file) => existsSync(join(root, file))) ?? TEMPLATES[0];
}

const levelOf = (line) => (line.fenced ? undefined : headingOf(line.text)?.level);

/** The lines under the first heading that names the Definition of done, up to the next heading of its level. */
function dodSection(lines) {
  const start = lines.findIndex(
    (line) => levelOf(line) !== undefined && HEADING.test(headingOf(line.text).text),
  );
  if (start === -1) return undefined;
  const level = levelOf(lines[start]);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => (levelOf(line) ?? Infinity) <= level);
  return end === -1 ? rest : rest.slice(0, end);
}

/** An item's title: its first bold span, without trailing punctuation. */
export function itemTitle(item) {
  const bold = /\*\*(.+?)\*\*/.exec(item);
  return (bold?.[1] ?? "")
    .trim()
    .replace(/[.,:;!?]+$/, "")
    .trim();
}

/** `{ titles }` of a file's Definition of done list, or `{ problem }`. */
function readList(root, file) {
  const text = readTextOrUndefined(join(root, file));
  if (text === undefined) return { problem: "the file is missing." };
  const section = dodSection(markdownLines(text));
  if (section === undefined) return { problem: 'no heading contains "Definition of done".' };
  const items = firstList(section);
  if (items === undefined) return { problem: "no list follows the Definition of done heading." };
  if (items.length !== ITEMS) {
    return { problem: `the Definition of done list has ${items.length} items, not ${ITEMS}.` };
  }
  return { titles: items.map(itemTitle) };
}

function difference(entry, reference) {
  const index = entry.titles.findIndex((title, at) => title !== reference.titles[at]);
  if (index === -1) return undefined;
  const item = `Definition of done item ${index + 1}`;
  return `${item} reads "${entry.titles[index]}"; in ${reference.file} it reads "${reference.titles[index]}".`;
}

/**
 * At most one finding per file: missing file, heading or list, a count other than 14, else the
 * first title that differs from docs/definition-of-done.md (else from the first file with 14 items).
 */
export function dodFindings(root) {
  const files = ["AGENTS.md", DOD_DOC, templatePath(root)];
  const entries = files.map((file) => ({ file, ...readList(root, file) }));
  const complete = entries.filter((entry) => entry.titles !== undefined);
  const reference = complete.find((entry) => entry.file === DOD_DOC) ?? complete[0];
  return entries.flatMap((entry) => {
    const problem =
      entry.problem ?? (entry === reference ? undefined : difference(entry, reference));
    return problem === undefined
      ? []
      : [{ file: entry.file, rule: "dod", message: problem, fix: FIX }];
  });
}
