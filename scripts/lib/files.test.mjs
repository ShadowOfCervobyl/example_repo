// @vitest-environment node
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { countLines, readTextOrUndefined, walkFiles } from "./files.mjs";
import { makeSymlink, makeTree, removeTrees } from "../test-support.mjs";

afterAll(removeTrees);

describe("walkFiles", () => {
  const tree = () =>
    makeTree({
      "b.md": "",
      "a/z.md": "",
      "a/b/c.json": "",
      "node_modules/pkg/x.md": "",
      "deep/node_modules/y.md": "",
    });

  it("lists every file, root-relative with '/', in sorted order", () => {
    const root = tree();
    expect(walkFiles(root)).toEqual([
      "a/b/c.json",
      "a/z.md",
      "b.md",
      "deep/node_modules/y.md",
      "node_modules/pkg/x.md",
    ]);
  });

  it("skips folders with the given names at any depth", () => {
    expect(walkFiles(tree(), { skip: ["node_modules"] })).toEqual(["a/b/c.json", "a/z.md", "b.md"]);
  });

  it("starts in a sub-folder and returns nothing for a missing one", () => {
    const root = tree();
    expect(walkFiles(root, { start: "a" })).toEqual(["a/b/c.json", "a/z.md"]);
    expect(walkFiles(root, { start: "missing" })).toEqual([]);
  });

  it("does not follow symlinks", () => {
    const root = tree();
    makeSymlink(root, "link", "a");
    expect(walkFiles(root, { skip: ["node_modules"] })).toEqual(["a/b/c.json", "a/z.md", "b.md"]);
  });
});

describe("readTextOrUndefined", () => {
  it("reads a file, or returns undefined when it is missing", () => {
    const root = makeTree({ "a.txt": "hello\n" });
    expect(readTextOrUndefined(join(root, "a.txt"))).toBe("hello\n");
    expect(readTextOrUndefined(join(root, "b.txt"))).toBeUndefined();
  });
});

describe("countLines", () => {
  it.each([
    ["", 0],
    ["one", 1],
    ["one\n", 1],
    ["one\ntwo", 2],
    ["one\ntwo\n", 2],
    ["\n\n", 2],
  ])("counts %j as %i lines", (text, lines) => {
    expect(countLines(text)).toBe(lines);
  });
});
