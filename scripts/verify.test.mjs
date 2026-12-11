// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { FAST_CHECKS, FULL_CHECKS, main, runScript, verify } from "./verify.mjs";
import { lastLine, makeTree, outputLines, removeTrees, runCli, runMain } from "./test-support.mjs";

afterAll(removeTrees);

const FAST = [
  "lint",
  "typecheck",
  "format:check",
  "test:coverage",
  "check:docs",
  "check:tests",
  "check:ui",
  "tokens:check",
  "deadcode",
  "gitleaks",
];
const SUMMARY = /^(PASS|FAIL) (\S+) (\d+\.\d)s$/;

/** A runner that fails the named scripts with their output; a clock that ticks 1.5 s per check. */
function fakes(failures = {}) {
  const calls = [];
  let clock = 0;
  const run = (check) => {
    calls.push(check);
    clock += 1500;
    const output = failures[check.script] ?? `${check.script} output\n`;
    return { code: check.script in failures ? 1 : 0, output };
  };
  const now = () => clock;
  let text = "";
  const write = (chunk) => {
    text += chunk;
  };
  return { run, now, write, calls, text: () => text };
}

describe("check lists", () => {
  it("runs the fast set in order", () => {
    expect(FAST_CHECKS.map((check) => check.script)).toEqual(FAST);
  });

  it("adds integration tests, e2e and build for --full", () => {
    expect(FULL_CHECKS.map((check) => check.script)).toEqual([
      ...FAST,
      "test:integration",
      "test:e2e",
      "build",
    ]);
  });
});

describe("verify", () => {
  it("runs every check, keeps going after a failure and returns 1", () => {
    const fake = fakes({ "check:docs": "docs broke\n" });
    expect(verify({ checks: FAST_CHECKS, ...fake })).toBe(1);
    expect(fake.calls.map((check) => check.script)).toEqual(FAST);
  });

  it("prints one summary line per check with the result and seconds", () => {
    const fake = fakes({ "check:docs": "docs broke\n", gitleaks: "leak\n" });
    verify({ checks: FAST_CHECKS, ...fake });
    const summaries = outputLines(fake.text()).filter((line) => SUMMARY.test(line));
    expect(summaries).toHaveLength(FAST.length);
    expect(summaries[0]).toBe("PASS lint 1.5s");
    expect(summaries[4]).toBe("FAIL check:docs 1.5s");
    expect(summaries[9]).toBe("FAIL gitleaks 1.5s");
  });

  it("prints the output of failing checks only, after all summary lines", () => {
    const fake = fakes({ "check:docs": "docs broke\n", "check:ui": "ui broke\n" });
    verify({ checks: FAST_CHECKS, ...fake });
    const lines = outputLines(fake.text());
    const lastSummary = lines.findLastIndex((line) => SUMMARY.test(line));
    expect(lines.indexOf("docs broke")).toBeGreaterThan(lastSummary);
    expect(lines.indexOf("ui broke")).toBeGreaterThan(lines.indexOf("docs broke"));
    expect(fake.text()).not.toContain("lint output");
    expect(lastLine(fake.text())).toBe("verify: 2 of 10 checks failed: check:docs, check:ui");
  });

  it("returns 0 and ends with verify: ok when every check passes", () => {
    const fake = fakes();
    expect(verify({ checks: FAST_CHECKS, ...fake })).toBe(0);
    expect(lastLine(fake.text())).toBe("verify: ok (10 checks)");
  });

  it("runs e2e with --pass-with-no-tests until specs exist", () => {
    const e2e = FULL_CHECKS.find((check) => check.script === "test:e2e");
    expect(e2e.args).toEqual(["--pass-with-no-tests"]);
  });
});

describe("runScript", () => {
  const scripts = {
    talk: "node -e \"console.log('to stdout'); console.error('to stderr'); process.exit(3)\"",
    args: "node print-args.js",
  };
  const project = () =>
    makeTree({
      "package.json": JSON.stringify({ scripts }),
      "print-args.js": 'console.log(process.argv.slice(2).join(" "));\n',
    });

  it("runs the npm script and returns its exit code and both output streams", () => {
    const result = runScript({ script: "talk" }, { cwd: project(), env: process.env });
    expect(result.code).toBe(3);
    expect(result.output).toContain("to stdout");
    expect(result.output).toContain("to stderr");
  });

  it("passes extra arguments to the script", () => {
    const result = runScript(
      { script: "args", args: ["--flag"] },
      { cwd: project(), env: process.env },
    );
    expect(result).toEqual({ code: 0, output: "--flag\n" });
  });

  it("fails a script that does not exist", () => {
    expect(runScript({ script: "nope" }, { cwd: project(), env: process.env }).code).not.toBe(0);
  });
});

describe("main", () => {
  /** A project where every fast check is a quick node command; `failing` exits 1 with output. */
  function checksProject(failing) {
    const scripts = Object.fromEntries(
      FAST.map((name) => [
        name,
        name === failing
          ? "node -e \"console.log('it broke'); process.exit(1)\""
          : "node -e \"console.log('fine')\"",
      ]),
    );
    return makeTree({ "package.json": JSON.stringify({ scripts }) });
  }

  it("runs the npm scripts in the project and returns 1 when one fails", async () => {
    const result = await runMain(main, [], { cwd: checksProject("check:ui") });
    expect(result.code).toBe(1);
    const lines = outputLines(result.stdout);
    expect(lines.filter((line) => SUMMARY.test(line))).toHaveLength(FAST.length);
    expect(lines).toContain("it broke");
    expect(lastLine(result.stdout)).toBe("verify: 1 of 10 checks failed: check:ui");
  }, 30_000);

  it.each([[["--nope"]], [["full"]], [["--full", "--full"]]])(
    "returns 2 with usage for %j",
    async (argv) => {
      const result = await runMain(main, argv, { cwd: checksProject() });
      expect(result.code).toBe(2);
      expect(result.stderr).toMatch(/usage/i);
    },
  );
});

describe("CLI", () => {
  it("exits 2 on an unknown flag", () => {
    expect(runCli("verify.mjs", ["--bogus"], { cwd: makeTree({}) }).code).toBe(2);
  });
});
