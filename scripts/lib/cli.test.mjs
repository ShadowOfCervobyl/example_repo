// @vitest-environment node
import { realpathSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import {
  checkName,
  formatFinding,
  isEntry,
  report,
  runIfEntry,
  sortFindings,
  usageError,
} from "./cli.mjs";
import { makeTree, removeTrees } from "../test-support.mjs";

afterAll(removeTrees);

function sink() {
  const sinkStream = { text: "" };
  sinkStream.write = (chunk) => {
    sinkStream.text += String(chunk);
    return true;
  };
  return sinkStream;
}

describe("formatFinding", () => {
  it("writes file, line, rule, message and fix on one line", () => {
    const finding = { file: "a.md", line: 3, rule: "link", message: "Broken.", fix: "Mend it." };
    expect(formatFinding(finding)).toBe("a.md:3 link: Broken. Fix: Mend it.");
  });

  it("leaves the line out when the finding has none", () => {
    const finding = { file: "a.md", rule: "naming", message: "Bad name.", fix: "Rename it." };
    expect(formatFinding(finding)).toBe("a.md naming: Bad name. Fix: Rename it.");
  });
});

describe("sortFindings", () => {
  it("orders by file, then line, with line-less findings first and ties kept in order", () => {
    const at = (file, line, rule = "r") => ({ file, line, rule, message: "m", fix: "f" });
    const findings = [at("b.md", 2), at("a.md", 9), at("b.md", undefined), at("a.md", 1, "x")];
    findings.push(at("a.md", 1, "y"));
    const sorted = sortFindings(findings);
    expect(sorted.map((f) => `${f.file}:${f.line}:${f.rule}`)).toEqual([
      "a.md:1:x",
      "a.md:1:y",
      "a.md:9:r",
      "b.md:undefined:r",
      "b.md:2:r",
    ]);
    expect(findings[0].file).toBe("b.md");
  });

  it("compares file names by code point, not locale", () => {
    const at = (file) => ({ file, rule: "r", message: "m", fix: "f" });
    expect(sortFindings([at("b"), at("B"), at("a")]).map((f) => f.file)).toEqual(["B", "a", "b"]);
  });
});

describe("report", () => {
  it("prints the ok summary and returns 0 without findings", () => {
    const stdout = sink();
    expect(report("check-x", [], stdout)).toBe(0);
    expect(stdout.text).toBe("check-x: ok\n");
  });

  it("prints each finding, then the count, and returns 1", () => {
    const stdout = sink();
    const findings = [
      { file: "a", rule: "r", message: "One.", fix: "F." },
      { file: "b", line: 2, rule: "r", message: "Two.", fix: "F." },
    ];
    expect(report("check-x", findings, stdout)).toBe(1);
    expect(stdout.text).toBe("a r: One. Fix: F.\nb:2 r: Two. Fix: F.\ncheck-x: 2 finding(s)\n");
  });
});

describe("usageError", () => {
  it("writes the problem and the usage to stderr and returns 2", () => {
    const stderr = sink();
    expect(usageError(stderr, "node x.mjs [--flag]", "unknown argument: --nope")).toBe(2);
    expect(stderr.text).toBe("unknown argument: --nope\nUsage: node x.mjs [--flag]\n");
  });
});

describe("checkName", () => {
  it("is the script's file name without .mjs", () => {
    expect(checkName(pathToFileURL("/repo/scripts/check-docs.mjs").href)).toBe("check-docs");
  });
});

describe("isEntry and runIfEntry", () => {
  const scriptPath = () => realpathSync(join(makeTree({ "tool.mjs": "" }), "tool.mjs"));

  it("knows the module node was started with", () => {
    const path = scriptPath();
    expect(isEntry(pathToFileURL(path).href, path)).toBe(true);
    expect(isEntry(pathToFileURL(path).href, undefined)).toBe(false);
    expect(isEntry(pathToFileURL(path).href, join(path, "..", "missing.mjs"))).toBe(false);
  });

  it("runs main with the process arguments and streams, and sets the exit code", async () => {
    const path = scriptPath();
    const stdout = sink();
    const stderr = sink();
    const proc = {
      argv: ["node", path, "--flag", "value"],
      cwd: () => "/somewhere",
      env: { A: "1" },
      stdout,
      stderr,
      exitCode: undefined,
    };
    let seen;
    const main = (argv, io) => {
      seen = { argv, io };
      io.stdout.write("ran\n");
      return Promise.resolve(1);
    };
    await runIfEntry(pathToFileURL(path).href, main, proc);
    expect(seen.argv).toEqual(["--flag", "value"]);
    expect(seen.io).toMatchObject({ cwd: "/somewhere", env: { A: "1" } });
    expect(stdout.text).toBe("ran\n");
    expect(proc.exitCode).toBe(1);
  });

  it("does nothing when the module was imported", async () => {
    const proc = { argv: ["node", "/elsewhere/other.mjs"], exitCode: undefined };
    let called = false;
    await runIfEntry(pathToFileURL(scriptPath()).href, () => (called = true), proc);
    expect(called).toBe(false);
    expect(proc.exitCode).toBeUndefined();
  });
});
