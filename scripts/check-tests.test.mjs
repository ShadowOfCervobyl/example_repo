// @vitest-environment node
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkTests, main } from "./check-tests.mjs";
import {
  FINDING_LINE,
  byRule,
  commitAll,
  expectWellFormed,
  git,
  initRepo,
  isolateEnv,
  lastLine,
  outputLines,
  removeTrees,
  runCli,
  runMain,
  writeTree,
} from "./test-support.mjs";

beforeAll(isolateEnv);
afterAll(() => {
  vi.unstubAllEnvs();
  removeTrees();
});

const md = (...lines) => `${lines.join("\n")}\n`;

/** `<callee>("case", () => {});` built at run time, so this file holds no banned call itself. */
const call = (callee) => `${callee}("case", () => {});`;
const BANNED_CALLS = [
  "it.skip",
  "describe.skip",
  "test.todo",
  "it.only",
  "describe.only",
  "test.fixme",
  "xit",
  "xdescribe",
  "xtest",
];
/** `it.skip.each` and the like, joined at run time for the same reason. */
const dot = (...names) => names.join(".");
const SKIP = "skip";
const OTHER_SPELLINGS = [
  [`${dot("it", "skip", "each")}`, `${dot("it", "skip", "each")}([1])("case %i", () => {});`],
  [
    `${dot("describe", "skip", "each")}`,
    `${dot("describe", "skip", "each")}([1])("case %i", () => {});`,
  ],
  [`${dot("it", "only", "each")}`, `${dot("it", "only", "each")}([1])("case %i", () => {});`],
  [`Vitest ${dot("it", "fails")}`, `${dot("it", "fails")}("case", () => {});`],
  [`Playwright ${dot("test", "fail")}`, `test("case", () => { ${dot("test", "fail")}(); });`],
  ["skipIf(true)", `${dot("it", "skipIf")}(true)("case", () => {});`],
  ["runIf(false)", `${dot("test", "runIf")}(false)("case", () => {});`],
  ["skipIf(1)", `${dot("describe", "skipIf")}(1)("group", () => {});`],
  ["runIf(0)", `${dot("it", "runIf")}(0)("case", () => {});`],
  ["skipIf(!0)", `${dot("it", "skipIf")}(!0)("case", () => {});`],
  ["runIf(!1)", `${dot("it", "runIf")}(!1)("case", () => {});`],
  [`the test-context ${SKIP}()`, `test("case", ({ ${SKIP} }) => { ${SKIP}(); });`],
];
const ALLOWED_SPELLINGS = [
  ["a test title about skipping", `it("${SKIP} (and resume)", () => {});`],
  [
    "skipIf with a real condition",
    `${dot("it", "skipIf")}(process.platform === "win32")("case", () => {});`,
  ],
  [
    "runIf with a real condition",
    `${dot("it", "runIf")}(Boolean(process.env.DATABASE_URL))("case", () => {});`,
  ],
  ["assert.fail, which is not on a test chain", 'assert.fail("unreachable");'],
];

const THRESHOLDS = { lines: 80, branches: 80, functions: 80, statements: 80 };

/** A vitest.config.ts whose thresholds sit on lines 7 to 10 (lines, branches, functions, statements). */
const vitestConfig = (thresholds = THRESHOLDS) =>
  md(
    'import { defineConfig } from "vitest/config";',
    "",
    "export default defineConfig({",
    "  test: {",
    "    coverage: {",
    "      thresholds: {",
    ...Object.entries(thresholds).map(([metric, value]) => `        ${metric}: ${String(value)},`),
    "      },",
    "    },",
    "  },",
    "});",
  );

const testFile = (...lines) => md('import { describe, it, test } from "vitest";', ...lines);

const BASE_FILES = {
  "src/lib/math.ts": "export const add = (a: number, b: number) => a + b;\n",
  "src/lib/math.test.ts": testFile('it("adds", () => {});'),
  "src/lib/old.ts": "export const old = 1;\n",
  "src/lib/old.test.ts": testFile('it("is old", () => {});'),
  "tests/e2e/home.spec.ts": md(
    'import { test } from "@playwright/test";',
    'test("home", async () => {});',
  ),
  "vitest.config.ts": vitestConfig(),
};

/** A repo whose `main` holds BASE_FILES and `files`, also as `origin/staging` (the default); on `feature`. */
function featureRepo({ withOrigin = true, files = {} } = {}) {
  const root = initRepo({ ...BASE_FILES, ...files });
  commitAll(root, "chore: base");
  if (withOrigin) git(root, "update-ref", "refs/remotes/origin/staging", "HEAD");
  git(root, "checkout", "-q", "-b", "feature");
  return root;
}

const remove = (root, ...files) => {
  for (const file of files) rmSync(join(root, file));
};

async function check(root, options = {}) {
  return expectWellFormed(await checkTests({ root, ...options }));
}

describe("checkTests baseline", () => {
  it("finds nothing when HEAD equals the base", async () => {
    expect(await check(featureRepo())).toEqual([]);
  });

  it("finds nothing after a commit that keeps every test", async () => {
    const root = featureRepo();
    writeTree(root, { "src/lib/math.ts": "export const add = (a: number, b: number) => b + a;\n" });
    commitAll(root, "refactor: swap operands");
    expect(await check(root)).toEqual([]);
  });
});

describe("rule deleted-test", () => {
  it("flags a test deleted in a commit", async () => {
    const root = featureRepo();
    remove(root, "src/lib/math.test.ts");
    commitAll(root, "test: drop math test");
    expect(await check(root)).toMatchObject([
      { rule: "deleted-test", file: "src/lib/math.test.ts" },
    ]);
  });

  it("flags a test deleted only in the working tree", async () => {
    const root = featureRepo();
    remove(root, "src/lib/math.test.ts");
    expect(await check(root)).toMatchObject([
      { rule: "deleted-test", file: "src/lib/math.test.ts" },
    ]);
  });

  it("accepts a renamed test", async () => {
    const root = featureRepo();
    git(root, "mv", "src/lib/math.test.ts", "src/lib/sum.test.ts");
    commitAll(root, "test: rename math test");
    expect(await check(root)).toEqual([]);
  });

  it("flags a test renamed to a name that is not test code", async () => {
    const root = featureRepo();
    git(root, "mv", "src/lib/math.test.ts", "src/lib/math.test.ts.off");
    commitAll(root, "test: park math test");
    expect(await check(root)).toMatchObject([
      { rule: "deleted-test", file: "src/lib/math.test.ts" },
    ]);
  });

  it("accepts a test deleted together with the source it covers", async () => {
    const root = featureRepo();
    remove(root, "src/lib/old.ts", "src/lib/old.test.ts");
    commitAll(root, "refactor: drop old module");
    expect(await check(root)).toEqual([]);
  });

  it("flags a test deleted with a file of its name that is not code, while the code stays", async () => {
    const root = featureRepo({ files: { "src/lib/math.md": "# Math\n" } });
    remove(root, "src/lib/math.test.ts", "src/lib/math.md");
    commitAll(root, "docs: drop math notes");
    expect(await check(root)).toMatchObject([
      { rule: "deleted-test", file: "src/lib/math.test.ts" },
    ]);
  });

  it("says what it saw, and how to rename or delete a test so that it passes", async () => {
    const root = featureRepo();
    remove(root, "src/lib/math.test.ts");
    commitAll(root, "test: drop math test");
    const [finding] = await check(root);
    expect(finding.message).toContain("existed at the merge-base and is gone");
    expect(finding.message).toContain("`@/modules/<name>`");
    expect(finding.fix).toContain("at least half");
    expect(finding.fix).not.toContain("git mv");
  });

  it("flags a deleted file under tests/", async () => {
    const root = featureRepo();
    remove(root, "tests/e2e/home.spec.ts");
    commitAll(root, "test: drop smoke spec");
    expect(await check(root)).toMatchObject([
      { rule: "deleted-test", file: "tests/e2e/home.spec.ts" },
    ]);
  });

  it("compares with the merge-base, not with the tip of the base", async () => {
    const root = featureRepo();
    git(root, "checkout", "-q", "main");
    writeTree(root, { "src/lib/late.test.ts": testFile('it("came later", () => {});') });
    commitAll(root, "test: add a test on main after the fork");
    git(root, "update-ref", "refs/remotes/origin/staging", "HEAD");
    git(root, "checkout", "-q", "feature");
    expect(await check(root)).toEqual([]);
  });
});

describe("rule deleted-test, for a test of modules (docs/start-a-new-project.md, section 6)", () => {
  const DEMO_TEST = "tests/integration/feedback-analytics.integration.test.tsx";
  const MODULES = {
    "src/modules/feedback/index.ts": 'export { FeedbackPrompt } from "./FeedbackPrompt";\n',
    "src/modules/feedback/FeedbackPrompt.tsx": "export const FeedbackPrompt = () => null;\n",
    "src/modules/feedback/FeedbackPrompt.test.tsx": testFile('it("renders", () => {});'),
    "src/modules/billing/index.ts": "export const bill = () => 1;\n",
    "src/lib/analytics.ts": "export const track = () => {};\n",
  };
  /** A test file that imports each specifier. */
  const importing = (...specifiers) =>
    testFile(
      ...specifiers.map((specifier, index) => `import * as dep${index} from "${specifier}";`),
      'it("works", () => {});',
    );

  it("accepts the demo removal: the module and its test deleted, a new test added", async () => {
    const root = featureRepo({
      files: { ...MODULES, [DEMO_TEST]: importing("@/modules/feedback", "@/lib/analytics") },
    });
    git(root, "rm", "-r", "-q", "src/modules/feedback", DEMO_TEST);
    writeTree(root, {
      "tests/integration/checkout.integration.test.tsx": importing("@/modules/billing"),
    });
    commitAll(root, "feat(checkout): replace the demo with the first screen");
    expect(await check(root)).toEqual([]);
  });

  it("flags a test of a module that stays", async () => {
    const root = featureRepo({
      files: { ...MODULES, [DEMO_TEST]: importing("@/modules/feedback") },
    });
    remove(root, DEMO_TEST);
    commitAll(root, "test: drop the integration test");
    expect(await check(root)).toMatchObject([{ rule: "deleted-test", file: DEMO_TEST }]);
  });

  it("flags a test of two modules when only one of them is deleted", async () => {
    const both = importing("@/modules/feedback", "@/modules/billing");
    const root = featureRepo({ files: { ...MODULES, [DEMO_TEST]: both } });
    git(root, "rm", "-r", "-q", "src/modules/feedback", DEMO_TEST);
    commitAll(root, "refactor: drop the feedback module");
    expect(await check(root)).toMatchObject([{ rule: "deleted-test", file: DEMO_TEST }]);
  });

  it("flags a test of a module that was renamed, not deleted", async () => {
    const root = featureRepo({
      files: { ...MODULES, [DEMO_TEST]: importing("@/modules/feedback") },
    });
    git(root, "mv", "src/modules/feedback", "src/modules/survey");
    git(root, "rm", "-q", DEMO_TEST);
    commitAll(root, "refactor: rename the feedback module to survey");
    expect(await check(root)).toMatchObject([{ rule: "deleted-test", file: DEMO_TEST }]);
  });

  it("says that a renamed module keeps its tests", async () => {
    const root = featureRepo({
      files: { ...MODULES, [DEMO_TEST]: importing("@/modules/feedback") },
    });
    remove(root, DEMO_TEST);
    commitAll(root, "test: drop the integration test");
    const [finding] = await check(root);
    expect(finding.message).toContain("a renamed module is not deleted");
    expect(finding.fix).toContain("deleted and not renamed");
    expect(finding.fix).toContain("point its tests at the new name");
  });

  it("flags a test that imports no module, though the code it imports is deleted", async () => {
    const root = featureRepo({ files: { ...MODULES, [DEMO_TEST]: importing("@/lib/analytics") } });
    remove(root, "src/lib/analytics.ts", DEMO_TEST);
    commitAll(root, "refactor: drop analytics");
    expect(await check(root)).toMatchObject([{ rule: "deleted-test", file: DEMO_TEST }]);
  });
});

describe("rule skip-or-focus", () => {
  it.each(BANNED_CALLS)("flags %s in a test file, with its line", async (callee) => {
    const root = featureRepo();
    writeTree(root, { "src/lib/math.test.ts": testFile(call(callee)) });
    const findings = await check(root);
    expect(findings).toMatchObject([
      { rule: "skip-or-focus", file: "src/lib/math.test.ts", line: 2 },
    ]);
  });

  it.each(OTHER_SPELLINGS)("flags %s, with its line", async (_case, source) => {
    const root = featureRepo();
    writeTree(root, { "src/lib/math.test.ts": testFile(source) });
    const findings = await check(root);
    expect(findings).toMatchObject([
      { rule: "skip-or-focus", file: "src/lib/math.test.ts", line: 2 },
    ]);
  });

  it.each(ALLOWED_SPELLINGS)("allows %s", async (_case, source) => {
    const root = featureRepo();
    writeTree(root, { "src/lib/math.test.ts": testFile(source) });
    expect(await check(root)).toEqual([]);
  });

  it("flags a focused test in a new, untracked test file", async () => {
    const root = featureRepo();
    writeTree(root, { "src/lib/new.test.ts": testFile(call("it.only")) });
    const findings = await check(root);
    expect(findings).toMatchObject([
      { rule: "skip-or-focus", file: "src/lib/new.test.ts", line: 2 },
    ]);
  });

  it("ignores look-alike calls", async () => {
    const root = featureRepo();
    const lookAlikes = testFile(
      "process.exit(1);",
      "fixture.onlyOne();",
      "list.skipWhile(() => true);",
      'it.each([1, 2])("handles %i", () => {});',
    );
    writeTree(root, { "src/lib/math.test.ts": lookAlikes });
    expect(await check(root)).toEqual([]);
  });

  it("ignores the same calls outside test files", async () => {
    const root = featureRepo();
    writeTree(root, {
      "src/lib/math.ts": md(`export const pick = (list) => ${call("list.skip")}`),
    });
    expect(await check(root)).toEqual([]);
  });

  it("ignores Markdown under tests/ that names the calls", async () => {
    const root = featureRepo();
    writeTree(root, {
      "tests/README.md": md("# Tests", "", `Never commit \`${call("it.only")}\`.`),
    });
    expect(await check(root)).toEqual([]);
  });
});

describe("rule coverage-threshold", () => {
  it("flags a threshold lowered at HEAD, with its line", async () => {
    const root = featureRepo();
    writeTree(root, { "vitest.config.ts": vitestConfig({ ...THRESHOLDS, branches: 70 }) });
    commitAll(root, "test: lower branches");
    const findings = await check(root);
    expect(findings).toMatchObject([
      { rule: "coverage-threshold", file: "vitest.config.ts", line: 8 },
    ]);
    expect(findings[0].message).toContain("branches");
  });

  it("flags a threshold removed at HEAD", async () => {
    const root = featureRepo();
    writeTree(root, {
      "vitest.config.ts": vitestConfig({ lines: 80, branches: 80, statements: 80 }),
    });
    commitAll(root, "test: drop functions threshold");
    const findings = await check(root);
    expect(findings).toMatchObject([{ rule: "coverage-threshold", file: "vitest.config.ts" }]);
    expect(findings[0].message).toContain("functions");
  });

  it("accepts raised thresholds", async () => {
    const root = featureRepo();
    writeTree(root, {
      "vitest.config.ts": vitestConfig({ ...THRESHOLDS, lines: 85, statements: 90 }),
    });
    commitAll(root, "test: raise thresholds");
    expect(await check(root)).toEqual([]);
  });
});

describe("rule base-ref", () => {
  it("flags a missing base ref and says how to get it", async () => {
    const findings = await check(featureRepo({ withOrigin: false }));
    expect(findings).toMatchObject([{ rule: "base-ref" }]);
    expect(findings[0].fix).toContain("git fetch origin staging");
    expect(findings[0].fix).toContain("--base");
  });

  it("still flags skips and focus when the base ref is missing", async () => {
    const root = featureRepo({ withOrigin: false });
    writeTree(root, { "src/lib/math.test.ts": testFile(call("it.only")) });
    const findings = await check(root);
    expect(byRule(findings, "base-ref")).toHaveLength(1);
    expect(byRule(findings, "skip-or-focus")).toMatchObject([
      { file: "src/lib/math.test.ts", line: 2 },
    ]);
  });

  it("compares with origin/staging by default, where feature branches start", async () => {
    const root = featureRepo({ withOrigin: false });
    git(root, "update-ref", "refs/remotes/origin/main", "main");
    git(root, "checkout", "-q", "-b", "staging", "main");
    remove(root, "src/lib/math.test.ts");
    commitAll(root, "test: drop math test, merged into staging earlier");
    git(root, "update-ref", "refs/remotes/origin/staging", "HEAD");
    git(root, "checkout", "-q", "-b", "next-feature");
    expect(await check(root)).toEqual([]);
  });

  it("compares with another base given as an option", async () => {
    const root = featureRepo({ withOrigin: false });
    remove(root, "src/lib/math.test.ts");
    commitAll(root, "test: drop math test");
    const findings = await check(root, { base: "main" });
    expect(findings).toMatchObject([{ rule: "deleted-test", file: "src/lib/math.test.ts" }]);
  });
});

describe("from a subfolder", () => {
  it("finds the same as from the repository root", async () => {
    const root = featureRepo({
      files: {
        "src/modules/feedback/index.ts": "export const ask = () => 1;\n",
        "tests/integration/feedback.integration.test.ts": testFile(
          'import { ask } from "@/modules/feedback";',
          'it("asks", () => {});',
        ),
      },
    });
    remove(root, "tests/integration/feedback.integration.test.ts");
    writeTree(root, { "vitest.config.ts": vitestConfig({ ...THRESHOLDS, lines: 70 }) });
    commitAll(root, "test: drop a test and lower a threshold");
    const fromRoot = await runMain(main, [], { cwd: root });
    const fromSubfolder = await runMain(main, [], { cwd: join(root, "src", "modules") });
    expect(fromRoot.code).toBe(1);
    expect(fromRoot.stdout).toContain(" deleted-test: ");
    expect(fromRoot.stdout).toContain(" coverage-threshold: ");
    expect(fromSubfolder).toEqual(fromRoot);
  });
});

describe("main", () => {
  function repoWithDeletedTest() {
    const root = featureRepo({ withOrigin: false });
    remove(root, "src/lib/math.test.ts");
    commitAll(root, "test: drop math test");
    return root;
  }

  it("reads the base from CHECK_TESTS_BASE", async () => {
    const result = await runMain(main, [], {
      cwd: repoWithDeletedTest(),
      env: { CHECK_TESTS_BASE: "main" },
    });
    expect(result.code).toBe(1);
    expect(outputLines(result.stdout)[0].startsWith("src/lib/math.test.ts deleted-test: ")).toBe(
      true,
    );
    expect(lastLine(result.stdout)).toBe("check-tests: 1 finding(s)");
  });

  it("prefers --base over CHECK_TESTS_BASE", async () => {
    const cwd = repoWithDeletedTest();
    const result = await runMain(main, ["--base", "main"], {
      cwd,
      env: { CHECK_TESTS_BASE: "no-such-ref" },
    });
    expect(result.code).toBe(1);
    expect(result.stdout).not.toContain("base-ref");
    expect(lastLine(result.stdout)).toBe("check-tests: 1 finding(s)");
  });

  it.each([[["--base"]], [["--nope"]]])("returns 2 with usage on stderr for %j", async (argv) => {
    const result = await runMain(main, argv, { cwd: featureRepo() });
    expect(result.code).toBe(2);
    expect(result.stderr).toMatch(/usage/i);
  });
});

describe("CLI", () => {
  it("exits 0 with the summary line on a clean branch", () => {
    const result = runCli("check-tests.mjs", [], { cwd: featureRepo() });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-tests: ok");
  });

  it("exits 1 with one line per finding, then the count", () => {
    const root = featureRepo();
    remove(root, "src/lib/math.test.ts");
    commitAll(root, "test: drop math test");
    const result = runCli("check-tests.mjs", [], { cwd: root });
    expect(result.code).toBe(1);
    const [finding, summary] = outputLines(result.stdout);
    expect(finding).toMatch(FINDING_LINE);
    expect(finding.startsWith("src/lib/math.test.ts deleted-test: ")).toBe(true);
    expect(summary).toBe("check-tests: 1 finding(s)");
  });

  it("exits 2 when --base has no ref", () => {
    expect(runCli("check-tests.mjs", ["--base"], { cwd: featureRepo() }).code).toBe(2);
  });
});
