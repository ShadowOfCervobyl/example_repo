// @vitest-environment node
// Edge cases W1 did not cover. Banned calls are built at run time, so this file holds none.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkTests, main } from "./check-tests.mjs";
import {
  commitAll,
  expectWellFormed,
  git,
  initRepo,
  isolateEnv,
  lastLine,
  makeTree,
  removeTrees,
  runMain,
  writeTree,
} from "./test-support.mjs";

beforeAll(isolateEnv);
afterAll(() => {
  vi.unstubAllEnvs();
  removeTrees();
});

const md = (...lines) => `${lines.join("\n")}\n`;
const call = (callee) => `${callee}("case", () => {});`;
const ONLY = ["it", "only"].join(".");

const config = (body) =>
  md("export default {", "  test: {", "    coverage: {", ...body, "    },", "  },", "};");
const TOP_LEVEL = ["      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },"];

const BASE_FILES = {
  "src/ui/button.tsx": "export const Button = () => null;\n",
  "src/ui/button.test.ts": md('it("renders", () => {});'),
  "src/lib/__snapshots__/math.test.ts.snap": "// snapshot\n",
  "tests/README.md": md("# Tests"),
  "vitest.config.ts": config(TOP_LEVEL),
};

function featureRepo(files = BASE_FILES) {
  const root = initRepo(files);
  commitAll(root, "chore: base");
  git(root, "update-ref", "refs/remotes/origin/staging", "HEAD");
  git(root, "checkout", "-q", "-b", "feature");
  return root;
}

const remove = (root, ...files) => {
  for (const file of files) rmSync(join(root, file));
};

async function check(root, options = {}) {
  return expectWellFormed(await checkTests({ root, ...options }));
}

describe("deleted-test edges", () => {
  it("accepts deleted files under tests/ and snapshots that are not test code", async () => {
    const root = featureRepo();
    remove(root, "tests/README.md", "src/lib/__snapshots__/math.test.ts.snap");
    commitAll(root, "docs: drop the tests stub");
    expect(await check(root)).toEqual([]);
  });

  it("excuses a test whose deleted source has another extension", async () => {
    const root = featureRepo();
    remove(root, "src/ui/button.tsx", "src/ui/button.test.ts");
    commitAll(root, "refactor: drop the button");
    expect(await check(root)).toEqual([]);
  });

  it("flags a test whose source was renamed, not deleted", async () => {
    const root = featureRepo();
    git(root, "mv", "src/ui/button.tsx", "src/ui/action.tsx");
    remove(root, "src/ui/button.test.ts");
    commitAll(root, "refactor: rename the button");
    expect(await check(root)).toMatchObject([
      { rule: "deleted-test", file: "src/ui/button.test.ts" },
    ]);
  });
});

describe("skip-or-focus edges", () => {
  it("ignores calls inside comments", async () => {
    const root = featureRepo();
    const text = md(`// ${call(ONLY)}`, "/*", `  ${call(ONLY)}`, "*/", 'it("runs", () => {});');
    writeTree(root, { "src/ui/button.test.ts": text });
    expect(await check(root)).toEqual([]);
  });

  it("flags every call on its own line", async () => {
    const root = featureRepo();
    const text = md(call(ONLY), call(["test", "skip"].join(".")));
    writeTree(root, { "src/ui/button.test.ts": text });
    const findings = await check(root);
    expect(findings.map((finding) => finding.line)).toEqual([1, 2]);
  });
});

describe("coverage-threshold edges", () => {
  it("counts a threshold that is commented out at HEAD as removed", async () => {
    const root = featureRepo();
    const body = [
      "      thresholds: {",
      "        lines: 80,",
      "        // branches: 80,",
      "        functions: 80,",
      "        statements: 80,",
      "      },",
    ];
    writeTree(root, { "vitest.config.ts": config(body) });
    commitAll(root, "test: comment out branches");
    const findings = await check(root);
    expect(findings).toMatchObject([{ rule: "coverage-threshold", file: "vitest.config.ts" }]);
    expect(findings[0].message).toContain("branches");
  });

  it("reads only the top level of the thresholds block", async () => {
    const root = featureRepo();
    const body = [
      "      thresholds: {",
      '        "src/ui/**": { lines: 10, branches: 10, functions: 10, statements: 10 },',
      "        lines: 80, branches: 80, functions: 80, statements: 80,",
      "      },",
    ];
    writeTree(root, { "vitest.config.ts": config(body) });
    commitAll(root, "test: add a per-folder threshold");
    expect(await check(root)).toEqual([]);
  });

  it("checks nothing when the base has no vitest config", async () => {
    const files = { ...BASE_FILES };
    delete files["vitest.config.ts"];
    const root = featureRepo(files);
    writeTree(root, { "vitest.config.ts": config(["      thresholds: { lines: 1 },"]) });
    commitAll(root, "test: add a config");
    expect(await check(root)).toEqual([]);
  });
});

describe("base-ref edges", () => {
  it("flags a base that shares no history with HEAD", async () => {
    const root = featureRepo();
    git(root, "checkout", "-q", "--orphan", "other");
    commitAll(root, "chore: unrelated root");
    git(root, "update-ref", "refs/remotes/origin/staging", "HEAD");
    git(root, "checkout", "-q", "feature");
    expect(await check(root)).toMatchObject([{ rule: "base-ref", file: "origin/staging" }]);
  });

  it("does not read a base that starts with a dash as an option", async () => {
    const findings = await check(featureRepo(), { base: "--all" });
    expect(findings).toMatchObject([{ rule: "base-ref", file: "--all" }]);
  });
});

describe("main edges", () => {
  it("accepts --base=<ref>", async () => {
    const root = featureRepo();
    remove(root, "src/ui/button.test.ts");
    commitAll(root, "test: drop the button test");
    const result = await runMain(main, ["--base=main"], { cwd: root });
    expect(result.code).toBe(1);
    expect(lastLine(result.stdout)).toBe("check-tests: 1 finding(s)");
  });

  it("returns 2 and names the problem when the folder is not a git repository", async () => {
    const result = await runMain(main, [], { cwd: makeTree({ "a.txt": "a\n" }) });
    expect(result.code).toBe(2);
    expect(result.stderr).toMatch(/check-tests: /);
  });
});
