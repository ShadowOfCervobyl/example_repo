// Markdown reading for check-docs: lines with their fence state, inline code, links, headings, lists.

const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})/;
const INLINE_CODE = /(?<!`)(`+)(?!`)(.+?)(?<!`)\1(?!`)/g;
const INLINE_LINK = /\[[^\]]*\]\(\s*(<[^>]*>|[^\s)]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
const LINK_DEFINITION = /^ {0,3}\[[^\]]+\]:\s*(<[^>]*>|\S+)/;
const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
const LIST_ITEM = /^( *)(?:[-*+]|\d{1,9}[.)])\s+(.*)$/;

function closesFence(line, fence) {
  const trimmed = line.trim();
  return trimmed.length >= fence.length && trimmed === fence[0].repeat(trimmed.length);
}

/** The lines of `text` (CRLF read as LF): 1-based number, text, and whether a fence holds it. */
export function markdownLines(text) {
  const lines = [];
  let fence;
  for (const [index, line] of text.replace(/\r\n?/g, "\n").split("\n").entries()) {
    if (fence === undefined) {
      fence = FENCE_OPEN.exec(line)?.[1];
      lines.push({ number: index + 1, text: line, fenced: fence !== undefined });
    } else {
      lines.push({ number: index + 1, text: line, fenced: true });
      if (closesFence(line, fence)) fence = undefined;
    }
  }
  return lines;
}

/** The contents of the inline code spans on a line, trimmed. */
export function inlineCode(line) {
  return [...line.matchAll(INLINE_CODE)].map((match) => match[2].trim());
}

/** Link and image targets on a line (inline code ignored), plus a reference definition's target. */
export function linkTargets(line) {
  const prose = line.replace(INLINE_CODE, (span) => " ".repeat(span.length));
  const targets = [...prose.matchAll(INLINE_LINK)].map((match) => match[1]);
  const definition = LINK_DEFINITION.exec(prose);
  if (definition !== null) targets.push(definition[1]);
  return targets.map((target) => target.replace(/^<(.*)>$/, "$1"));
}

/** `{ level, text }` when the line is an ATX heading, else undefined. */
export function headingOf(line) {
  const match = HEADING.exec(line);
  return match === null ? undefined : { level: match[1].length, text: match[2] ?? "" };
}

/** A non-blank line at or left of the list's margin that is not one of its items ends the list. */
function endsList(text, indent) {
  return text.trim() !== "" && /^ */.exec(text)[0].length <= indent;
}

/**
 * The text of each top-level item of the first list in `lines` (from markdownLines), with the
 * marker and any checkbox dropped; undefined when there is no list. Nested items, wrapped lines
 * and fenced lines are not items.
 */
export function firstList(lines) {
  const start = lines.findIndex((line) => !line.fenced && LIST_ITEM.test(line.text));
  if (start === -1) return undefined;
  const indent = LIST_ITEM.exec(lines[start].text)[1].length;
  const items = [];
  for (const { text, fenced } of lines.slice(start)) {
    const item = fenced ? null : LIST_ITEM.exec(text);
    if (item !== null && item[1].length === indent)
      items.push(item[2].replace(/^\[[ xX]\]\s+/, ""));
    else if (endsList(text, indent)) break;
  }
  return items;
}
