// @vitest-environment node
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkMessage, checkRange, main } from "./check-commit-msg.mjs";
import {
  FINDING_LINE,
  commitAll,
  expectWellFormed,
  git,
  initRepo,
  isolateEnv,
  lastLine,
  makeTree,
  outputLines,
  removeTrees,
  runCli,
  runMain,
} from "./test-support.mjs";

beforeAll(isolateEnv);
afterAll(() => {
  vi.unstubAllEnvs();
  removeTrees();
});

const TYPES = [
  "feat",
  "fix",
  "docs",
  "style",
  "refactor",
  "perf",
  "test",
  "build",
  "ci",
  "chore",
  "revert",
];
const TRAILERS = [
  "Co-Authored-By: Example Agent <agent@example.com>",
  "Claude-Session: https://claude.ai/code/session_example",
].join("\n");

async function check(text) {
  return expectWellFormed(await checkMessage(text));
}

/** A repo with `chore: start` on main, then the given commits on branch `feature`. */
function repoWithCommits(...messages) {
  const root = initRepo({ "README.md": "# Fixture\n" });
  commitAll(root, "chore: start");
  git(root, "checkout", "-q", "-b", "feature");
  const shas = messages.map((message) => commitAll(root, message));
  return { root, shas };
}

const shortSha = (root, sha) => git(root, "rev-parse", "--short", sha);

describe("checkMessage subject", () => {
  it.each([
    "feat: add login",
    "fix(api-client): handle an empty body",
    "feat(auth)!: drop legacy tokens",
    "refactor!: rename the module",
    "test(check-docs): add failing tests for the docs check",
  ])("accepts %j", async (subject) => {
    expect(await check(`${subject}\n`)).toEqual([]);
  });

  it.each(TYPES)("accepts the type %s", async (type) => {
    expect(await check(`${type}: change one thing\n`)).toEqual([]);
  });

  it.each([
    ["an unknown type", "feature: add login"],
    ["an upper-case type", "Feat: add login"],
    ["an upper-case scope", "feat(API): add login"],
    ["a scope that is not kebab-case", "feat(api_client): add login"],
    ["an empty scope", "feat(): add login"],
    ["no summary", "feat:"],
    ["no space after the colon", "feat:add login"],
    ["a trailing period", "feat: add login."],
    ["no type", "add login"],
  ])("flags %s", async (_case, subject) => {
    expect(await check(`${subject}\n`)).toMatchObject([{ rule: "subject-format", line: 1 }]);
  });

  it("accepts a subject of 72 characters", async () => {
    const subject = `feat: ${"a".repeat(66)}`;
    expect(subject).toHaveLength(72);
    expect(await check(`${subject}\n`)).toEqual([]);
  });

  it("flags a subject of 73 characters", async () => {
    const subject = `feat: ${"a".repeat(67)}`;
    expect(await check(`${subject}\n`)).toMatchObject([{ rule: "subject-length", line: 1 }]);
  });
});

describe("checkMessage body", () => {
  it("accepts a body after a blank line, with trailers at the end", async () => {
    expect(await check(`feat: add login\n\nExplain why.\n\n${TRAILERS}\n`)).toEqual([]);
  });

  it("accepts trailers alone after the blank line", async () => {
    expect(await check(`fix: handle an empty body\n\n${TRAILERS}\n`)).toEqual([]);
  });

  it("flags a body that starts right under the subject", async () => {
    expect(await check("feat: add login\nExplain why.\n")).toMatchObject([
      { rule: "blank-line", line: 2 },
    ]);
  });

  it("ignores comment lines", async () => {
    expect(
      await check("feat: add login\n\n# Please enter the commit message.\n# On branch main\n"),
    ).toEqual([]);
  });

  it("takes the subject from the first line that is not a comment", async () => {
    expect(await check("# Write a subject.\nfeat: add login\n")).toEqual([]);
  });

  it("flags a message with nothing but comments", async () => {
    expect(await check("# Only a comment\n\n")).toMatchObject([{ rule: "subject-format" }]);
  });
});

describe("git-generated subjects", () => {
  it.each([
    "Merge branch 'main' into feat/login",
    "Merge branch 'feature'",
    "Merge pull request #12 from example/feat-login",
    "Merge remote-tracking branch 'origin/main'",
    "Merge tag 'v1.2.0'",
    `Merge ${"4f2a9c1e".repeat(5)} into ${"7b3d0e5a".repeat(5)}`,
    'Revert "feat: add login"',
    `Revert "feat: ${"a".repeat(70)}"`,
    "Merge branches 'b' and 'c'",
    "Merge branches 'b', 'c' and 'd' into feature",
    `Merge commit '${"35479d66".repeat(5)}'`,
    "Merge commit '6ee14ce' into feature",
    'Reapply "feat: change f"',
  ])("accepts %j", async (subject) => {
    expect(await check(`${subject}\n`)).toEqual([]);
  });

  it.each([
    "Merged the login work",
    "Revert the login work",
    "Merge everything into one big change",
    'Revert "feat: add login',
    "Merge branches into one",
    "Merge commit history into one file",
    "Reapply the login work",
    'Reapply "feat: add login',
  ])("flags %j", async (subject) => {
    expect(await check(`${subject}\n`)).toMatchObject([{ rule: "subject-format", line: 1 }]);
  });
});

describe("checkRange", () => {
  it("reports each bad commit by its short SHA, with the line in its message", async () => {
    const { root, shas } = repoWithCommits("feat: one", "bad message", "fix: three");
    const findings = expectWellFormed(await checkRange("main..feature", { root }));
    expect(findings).toMatchObject([
      { rule: "subject-format", file: shortSha(root, shas[1]), line: 1 },
    ]);
  });

  it("accepts the merge commits git writes", async () => {
    const { root } = repoWithCommits("feat: one");
    const start = git(root, "rev-parse", "main");
    git(root, "checkout", "-q", "main");
    commitAll(root, "fix: two");
    git(root, "merge", "-q", "--no-ff", "--no-edit", "feature");
    expect(git(root, "log", "-1", "--format=%s")).toMatch(/^Merge branch 'feature'/);
    expect(expectWellFormed(await checkRange(`${start}..main`, { root }))).toEqual([]);
  });

  it("finds nothing in an empty range", async () => {
    const { root } = repoWithCommits("bad message");
    expect(expectWellFormed(await checkRange("feature..feature", { root }))).toEqual([]);
  });

  it("passes the range to git as a revision, never as an option", async () => {
    const { root } = repoWithCommits("feat: one");
    const output = join(makeTree(), "log.txt");
    expect(() => checkRange(`--output=${output}`, { root })).toThrow();
    expect(existsSync(output)).toBe(false);
  });
});

describe("main", () => {
  const messageDir = (text) => makeTree({ "msg.txt": text });

  it("returns 0 and prints the summary for a valid message file", async () => {
    const result = await runMain(main, ["msg.txt"], { cwd: messageDir("feat: add login\n") });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-commit-msg: ok");
  });

  it("returns 1 and names the file for a bad message", async () => {
    const result = await runMain(main, ["msg.txt"], { cwd: messageDir("bad message\n") });
    expect(result.code).toBe(1);
    expect(outputLines(result.stdout)[0].startsWith("msg.txt:1 subject-format: ")).toBe(true);
    expect(lastLine(result.stdout)).toBe("check-commit-msg: 1 finding(s)");
  });

  it("checks every commit of a --range", async () => {
    const { root, shas } = repoWithCommits("feat: one", "bad message");
    const result = await runMain(main, ["--range", "main..feature"], { cwd: root });
    expect(result.code).toBe(1);
    expect(
      outputLines(result.stdout)[0].startsWith(`${shortSha(root, shas[1])}:1 subject-format: `),
    ).toBe(true);
    expect(lastLine(result.stdout)).toBe("check-commit-msg: 1 finding(s)");
  });

  it("returns 2 for a --range that starts with -, and git writes no file", async () => {
    const { root } = repoWithCommits("feat: one");
    const output = join(makeTree(), "log.txt");
    const result = await runMain(main, ["--range", `--output=${output}`], { cwd: root });
    expect(result.code).toBe(2);
    expect(result.stderr).toMatch(/usage/i);
    expect(existsSync(output)).toBe(false);
  });

  it.each(["..HEAD", "HEAD..", "...HEAD", "HEAD...", ""])(
    "returns 2 for the range %j, which has an empty side",
    async (range) => {
      const { root } = repoWithCommits("feat: one");
      const result = await runMain(main, ["--range", range], { cwd: root });
      expect(result.code).toBe(2);
      expect(result.stderr).toMatch(/usage/i);
    },
  );

  it("checks a symmetric range main...feature", async () => {
    const { root } = repoWithCommits("feat: one", "bad message");
    const result = await runMain(main, ["--range", "main...feature"], { cwd: root });
    expect(result.code).toBe(1);
    expect(lastLine(result.stdout)).toBe("check-commit-msg: 1 finding(s)");
  });

  it.each([[[]], [["--range"]], [["--nope"]]])(
    "returns 2 with usage on stderr for %j",
    async (argv) => {
      const result = await runMain(main, argv, { cwd: messageDir("feat: add login\n") });
      expect(result.code).toBe(2);
      expect(result.stderr).toMatch(/usage/i);
    },
  );

  it.each([[["missing.txt"]], [["--range", "main..no-such-branch"]]])(
    "returns 2 with a message on stderr for %j",
    async (argv) => {
      const { root } = repoWithCommits("feat: one");
      const result = await runMain(main, argv, { cwd: root });
      expect(result.code).toBe(2);
      expect(result.stderr).toMatch(/\S/);
    },
  );
});

describe("CLI", () => {
  it("exits 0 for a valid message file, as the commit-msg hook calls it", () => {
    const cwd = makeTree({ "msg.txt": `feat: add login\n\n${TRAILERS}\n` });
    const result = runCli("check-commit-msg.mjs", ["msg.txt"], { cwd });
    expect(result.code).toBe(0);
    expect(lastLine(result.stdout)).toBe("check-commit-msg: ok");
  });

  it("exits 1 for a bad message, one line per finding, then the count", () => {
    const cwd = makeTree({ "msg.txt": "feat: add login.\n" });
    const result = runCli("check-commit-msg.mjs", ["msg.txt"], { cwd });
    expect(result.code).toBe(1);
    const [finding, summary] = outputLines(result.stdout);
    expect(finding).toMatch(FINDING_LINE);
    expect(finding.startsWith("msg.txt:1 subject-format: ")).toBe(true);
    expect(summary).toBe("check-commit-msg: 1 finding(s)");
  });

  it("exits 2 without arguments", () => {
    expect(runCli("check-commit-msg.mjs", [], { cwd: makeTree() }).code).toBe(2);
  });
});
