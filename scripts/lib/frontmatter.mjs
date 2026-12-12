// Reads the YAML frontmatter of a SKILL.md: top-level keys with their scalar values, and what it
// cannot read. Enough YAML for skills: plain, quoted, folded (>) and literal (|) scalars, flow
// values, nested blocks, comments.

const KEY = /^([A-Za-z0-9_-]+):(?:[ \t]+(.*))?$/;
const BLOCK_SCALAR = /^([|>])[+-]?[ \t]*(?:#.*)?$/;
const NESTED = /^\s+(?:[A-Za-z0-9_"'-]+:(?:\s|$)|-\s)/;
const SKIPPED_LINE = /^\s*(?:#.*)?$/;
const MAPPING_COLON = /:(?:\s|$)/;
const FLOW = /^[[{]/;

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

const UNREAD = {
  quote: (key) => ({
    problem: `has a quoted \`${key}\` value with no closing quote`,
    fix: "Close the quote, or drop the quotes.",
  }),
  colon: (key) => ({
    problem: `has a colon before a space or the line end in the unquoted \`${key}\` value, which YAML reads as a new key`,
    fix: 'Quote the value (`key: "..."`) or make it a folded block (`key: >`).',
  }),
};

/** `{ value }` of a quoted scalar; the text as it stands and `unread: "quote"` when it does not close. */
function quoted(text) {
  if (text.startsWith('"')) {
    const match = /^"((?:[^"\\]|\\.)*)"/.exec(text);
    if (match === null) return { value: text, unread: "quote" };
    return { value: match[1].replace(/\\(.)/g, (_, char) => (char === "n" ? "\n" : char)) };
  }
  const match = /^'((?:[^']|'')*)'/.exec(text);
  return match === null
    ? { value: text, unread: "quote" }
    : { value: match[1].replace(/''/g, "'") };
}

const plainLine = (line) => line.trim().replace(/(?:^|\s+)#.*$/, "");

/**
 * `{ value, unread }` of a key: the value is a string, or undefined for a nested mapping or list;
 * `unread` names what YAML would not read as that string ("quote" or "colon"), if anything.
 */
function valueOf(head, block) {
  const style = BLOCK_SCALAR.exec(head)?.[1];
  if (style !== undefined) return { value: blockScalar(style, block) };
  const filled = block.filter((line) => line.trim() !== "");
  if (head === "" && filled.length > 0 && NESTED.test(filled[0])) return { value: undefined };
  const text = [head, ...filled]
    .map((line) => line.trim())
    .join(" ")
    .trim();
  if (/^["']/.test(text)) return quoted(text);
  const plain = [head, ...filled].map(plainLine).filter((line) => line !== "");
  const colon = !FLOW.test(text) && plain.some((line) => MAPPING_COLON.test(line));
  return { value: plain.join(" "), ...(colon ? { unread: "colon" } : {}) };
}

/** The blank and indented lines after `yaml[index]`: the rest of the value that starts there. */
function blockAfter(yaml, index) {
  const end = yaml.findIndex((line, at) => at > index && line.trim() !== "" && !/^\s/.test(line));
  return yaml.slice(index + 1, end === -1 ? yaml.length : end);
}

/** A problem at `index`, the 0-based line in the frontmatter. */
function unreadLine(index, line) {
  return {
    index,
    problem: `has a frontmatter line it cannot read: \`${line.trim()}\``,
    fix: "Write each top-level line as `key: value`, and indent the lines that continue a value.",
  };
}

/**
 * Top-level keys in order, each with its value (a string, or undefined when nested), and the
 * problems: lines the reader cannot read, duplicate keys, unclosed quotes and colons that YAML
 * would read as keys. Each problem has `index`, its 0-based line in `yaml`.
 */
export function parseFrontmatter(yaml) {
  const entries = new Map();
  const problems = [];
  for (let index = 0; index < yaml.length;) {
    const key = KEY.exec(yaml[index]);
    if (key === null) {
      if (!SKIPPED_LINE.test(yaml[index])) problems.push(unreadLine(index, yaml[index]));
      index += 1;
      continue;
    }
    const block = blockAfter(yaml, index);
    const { value, unread } = valueOf(key[2] ?? "", block);
    if (entries.has(key[1])) {
      const fix = "Keep one; YAML parsers reject a duplicate key or keep only the last.";
      problems.push({ index, problem: `has the frontmatter key \`${key[1]}\` twice`, fix });
    }
    if (unread !== undefined) problems.push({ index, ...UNREAD[unread](key[1]) });
    entries.set(key[1], value);
    index += 1 + block.length;
  }
  return { entries, problems };
}
