// Reads the YAML frontmatter of a SKILL.md: top-level keys with their scalar values.
// Enough YAML for skills: plain, quoted, folded (>) and literal (|) scalars, nested blocks, comments.

const KEY = /^([A-Za-z0-9_-]+):(?:[ \t]+(.*))?$/;
const BLOCK_SCALAR = /^([|>])[+-]?[ \t]*(?:#.*)?$/;
const NESTED = /^\s+(?:[A-Za-z0-9_"'-]+:(?:\s|$)|-\s)/;

/** `{ yaml, body }` (yaml as lines) when the text opens with a closed `---` block, else undefined. */
export function splitFrontmatter(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (lines[0].trim() !== "---") return undefined;
  const end = lines.findIndex((line, index) => index > 0 && line.trim() === "---");
  if (end === -1) return undefined;
  return { yaml: lines.slice(1, end), body: lines.slice(end + 1).join("\n") };
}

function blockScalar(style, block) {
  const filled = block.filter((line) => line.trim() !== "");
  const indent = Math.min(...filled.map((line) => /^\s*/.exec(line)[0].length));
  const lines = block.map((line) => line.slice(indent).trimEnd());
  if (style === "|") return lines.join("\n").trim();
  return lines
    .join("\n")
    .trim()
    .replace(/([^\n])\n(?!\n)/g, "$1 ")
    .replace(/\n\n/g, "\n");
}

function quoted(text) {
  if (text.startsWith('"')) {
    const match = /^"((?:[^"\\]|\\.)*)"/.exec(text);
    return match === null
      ? text
      : match[1].replace(/\\(.)/g, (_, char) => (char === "n" ? "\n" : char));
  }
  const match = /^'((?:[^']|'')*)'/.exec(text);
  return match === null ? text : match[1].replace(/''/g, "'");
}

const plainLine = (line) => line.trim().replace(/(?:^|\s+)#.*$/, "");

/** The value of a key: a string, or undefined for a nested mapping or list. */
function valueOf(head, block) {
  const style = BLOCK_SCALAR.exec(head)?.[1];
  if (style !== undefined) return blockScalar(style, block);
  const filled = block.filter((line) => line.trim() !== "");
  if (head === "" && filled.length > 0 && NESTED.test(filled[0])) return undefined;
  const text = [head, ...filled]
    .map((line) => line.trim())
    .join(" ")
    .trim();
  if (/^["']/.test(text)) return quoted(text);
  return [head, ...filled]
    .map(plainLine)
    .filter((line) => line !== "")
    .join(" ");
}

/** Top-level keys in order, each with its value (a string, or undefined when nested). */
export function parseFrontmatter(yaml) {
  const entries = new Map();
  for (let index = 0; index < yaml.length; ) {
    const key = KEY.exec(yaml[index]);
    index += 1;
    if (key === null) continue;
    const block = [];
    while (index < yaml.length && (yaml[index].trim() === "" || /^\s/.test(yaml[index]))) {
      block.push(yaml[index]);
      index += 1;
    }
    entries.set(key[1], valueOf(key[2] ?? "", block));
  }
  return entries;
}
