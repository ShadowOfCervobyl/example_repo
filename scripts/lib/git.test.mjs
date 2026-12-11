// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { git, gitError, tryGit } from "./git.mjs";
import { cleanEnv, commitAll, initRepo, isolateEnv, removeTrees } from "../test-support.mjs";

beforeAll(isolateEnv);
afterAll(() => {
  vi.unstubAllEnvs();
  removeTrees();
});

describe("git", () => {
  it("returns git's output", () => {
    const root = initRepo({ "a.txt": "a\n" });
    commitAll(root, "chore: start");
    expect(git(root, ["log", "--format=%s"]).trim()).toBe("chore: start");
  });

  it("uses the environment it is given", () => {
    const root = initRepo();
    const env = cleanEnv({ GIT_AUTHOR_NAME: "Someone Else" });
    expect(git(root, ["var", "GIT_AUTHOR_IDENT"], env)).toMatch(/^Someone Else /);
  });

  it("throws an error that carries git's message", () => {
    const root = initRepo();
    let error;
    try {
      git(root, ["rev-parse", "--verify", "no-such-ref"]);
    } catch (caught) {
      error = caught;
    }
    expect(gitError(error)).toMatch(/no-such-ref|fatal/);
  });
});

describe("tryGit", () => {
  it("returns undefined instead of throwing", () => {
    const root = initRepo();
    expect(tryGit(root, ["rev-parse", "--verify", "--quiet", "no-such-ref"])).toBeUndefined();
    expect(tryGit(root, ["rev-parse", "--is-inside-work-tree"])).toBe("true\n");
  });
});

describe("gitError", () => {
  it("falls back to the error message when there is no stderr", () => {
    expect(gitError(new Error("spawn failed"))).toBe("spawn failed");
    expect(gitError(Object.assign(new Error("x"), { stderr: "  \n" }))).toBe("x");
  });
});
