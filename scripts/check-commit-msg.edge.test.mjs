// @vitest-environment node
// Edge cases W1 did not cover: messages as git hands them to the commit-msg hook.
import { describe, expect, it } from "vitest";
import { checkMessage } from "./check-commit-msg.mjs";
import { expectWellFormed } from "./test-support.mjs";

const check = async (text) => expectWellFormed(await checkMessage(text));

describe("checkMessage on editor messages", () => {
  it("ignores everything below the scissors line of `git commit -v`", async () => {
    const message = [
      "feat: add login",
      "",
      "# ------------------------ >8 ------------------------",
      "diff --git a/x b/x",
      "Not a body line.",
      "",
    ].join("\n");
    expect(await check(message)).toEqual([]);
  });

  it("reads CRLF line endings", async () => {
    expect(await check("feat: add login\r\n\r\nExplain why.\r\n")).toEqual([]);
    expect(await check("feat: add login\r\nExplain why.\r\n")).toMatchObject([
      { rule: "blank-line", line: 2 },
    ]);
  });

  it("skips blank lines before the subject and keeps real line numbers", async () => {
    expect(await check("\n\nfeat: add login.\n")).toMatchObject([
      { rule: "subject-format", line: 3 },
    ]);
  });

  it("names the trailing period in the message", async () => {
    const [finding] = await check("fix: handle an empty body.\n");
    expect(finding.message).toMatch(/period/);
  });

  it("names the file it was given", async () => {
    const [finding] = await checkMessage("bad message\n", { file: ".git/COMMIT_EDITMSG" });
    expect(finding.file).toBe(".git/COMMIT_EDITMSG");
  });
});
