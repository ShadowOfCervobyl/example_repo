// File helpers shared by the check scripts. Paths they return are root-relative and use '/'.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function entriesOf(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

/**
 * Regular files under `start` (root-relative), sorted. Symlinks are not followed;
 * folders named in `skip` are left out at any depth.
 */
export function walkFiles(root, { start = "", skip = [] } = {}) {
  const skipped = new Set(skip);
  const files = [];
  const pending = [start];
  while (pending.length > 0) {
    const dir = pending.pop();
    for (const entry of entriesOf(join(root, dir))) {
      const path = dir === "" ? entry.name : `${dir}/${entry.name}`;
      if (entry.isFile()) files.push(path);
      else if (entry.isDirectory() && !skipped.has(entry.name)) pending.push(path);
    }
  }
  return files.sort();
}

/** The file's text, or undefined when it cannot be read. */
export function readTextOrUndefined(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
}

/** Lines in `text`: one per newline, plus one for a last line without a newline. */
export function countLines(text) {
  if (text === "") return 0;
  const newlines = text.split("\n").length - 1;
  return text.endsWith("\n") ? newlines : newlines + 1;
}
