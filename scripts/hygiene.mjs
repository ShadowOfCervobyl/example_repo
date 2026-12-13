import { execFileSync } from "node:child_process";
import { lstatSync, realpathSync } from "node:fs";
import { basename, resolve } from "node:path";

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", input: "", maxBuffer: 32 * 1024 * 1024 });
}
const files = (...args) =>
  git("ls-files", "-z", ...args)
    .split("\0")
    .filter(Boolean);
const residue = ["*.bak", "*.tmp", "*.orig", "*.rej", "*.swp", "*.swo", "*.log", "*~"];
const outputs = [
  "node_modules",
  ".next",
  "coverage",
  "test-results",
  "playwright-report",
  "dist",
  "build",
];

function stagedFiles() {
  const index = new Map();
  for (const entry of files("--stage")) {
    const [mode, id] = entry.split(" ", 2);
    if (mode.startsWith("100")) index.set(entry.slice(entry.indexOf("\t") + 1), id);
  }

  return index;
}

function workingFiles(index) {
  // Check both snapshots. A working edit must not conceal a staged duplicate.
  const working = new Map(index);
  const changed = files("--modified", "--others", "--exclude-standard");
  const regular = [];
  for (const path of new Set(changed)) {
    working.delete(path);
    if (
      lstatSync(path, { throwIfNoEntry: false })?.isFile() &&
      realpathSync(path) === resolve(path)
    )
      regular.push(path);
  }
  for (let i = 0; i < regular.length; i += 100) {
    const batch = regular.slice(i, i + 100);
    const ids = git("hash-object", "--no-filters", "--", ...batch)
      .trim()
      .split("\n");
    batch.forEach((path, j) => working.set(path, ids[j]));
  }

  return working;
}

function duplicateGroups(index, working) {
  const empty = git("hash-object", "--stdin").trim();
  const duplicates = new Map();
  for (const tree of [index, working]) {
    const groups = new Map();
    for (const [path, id] of tree) {
      if (id === empty) continue;
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(path);
    }
    for (const group of groups.values()) {
      if (
        group.length < 2 ||
        group.every((path) => /^\.agents\/skills\/[^/]+\/LICENSE$/.test(path))
      )
        continue;
      duplicates.set(JSON.stringify(group.sort()), group);
    }
  }
  return [...duplicates.values()];
}

export function hygiene() {
  const index = stagedFiles();
  const working = workingFiles(index);
  const ignored = files(
    "--others",
    "--ignored",
    "--exclude-standard",
    "--",
    ...residue,
    ".DS_Store",
    "._*",
    ...outputs.map((name) => ":(exclude,glob)**/" + name + "/**"),
  );
  const artifacts = [...new Set([...index.keys(), ...working.keys(), ...ignored])].filter(
    (path) =>
      basename(path) === ".DS_Store" ||
      basename(path).startsWith("._") ||
      residue.some((pattern) => path.endsWith(pattern.slice(1))),
  );
  return { duplicates: duplicateGroups(index, working), artifacts };
}
