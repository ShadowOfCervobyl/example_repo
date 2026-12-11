// @vitest-environment node
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Fixture tests for the import boundaries in eslint.config.js: for each pattern, one import
// that must fail and one that must pass. Each snippet is linted as if it were the named file.
const eslint = new ESLint({ cwd: import.meta.dirname });

async function restrictedImportMessages(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? [])
    .filter((message) => message.ruleId === "no-restricted-imports")
    .map((message) => message.message);
}

const PAGE = "src/app/page.tsx";
const MODULE_FILE = "src/modules/feedback/FeedbackPrompt.tsx";
const ICON_REGISTRY = "src/components/icons/icon-registry.ts";

describe("eslint.config.js import boundaries", { timeout: 60_000 }, () => {
  it("rejects a file inside another module", async () => {
    const messages = await restrictedImportMessages(
      'import { FeedbackPrompt } from "@/modules/feedback/FeedbackPrompt";',
      PAGE,
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("only through `@/modules/<name>`");
  });

  it("accepts a module's public API", async () => {
    const messages = await restrictedImportMessages(
      'import { FeedbackPrompt } from "@/modules/feedback";',
      PAGE,
    );

    expect(messages).toEqual([]);
  });

  it("rejects an index file in a shared folder", async () => {
    const messages = await restrictedImportMessages(
      'import { Button } from "@/components/ui/index";',
      PAGE,
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("no barrel file");
  });

  it("accepts the file itself in a shared folder", async () => {
    const messages = await restrictedImportMessages(
      'import { Button } from "@/components/ui/Button";',
      PAGE,
    );

    expect(messages).toEqual([]);
  });

  it.each(["@/content", "@/components/ui", "@/lib/analytics"])(
    "rejects the shared folder %s imported as a whole",
    async (source) => {
      const messages = await restrictedImportMessages(`import * as shared from "${source}";`, PAGE);

      expect(messages).toHaveLength(1);
      expect(messages[0]).toContain("no barrel file");
    },
  );

  it("accepts a file directly in a shared folder", async () => {
    const messages = await restrictedImportMessages(
      'import { apiFetch } from "@/lib/api";\nimport { STRINGS } from "@/content/strings";',
      PAGE,
    );

    expect(messages).toEqual([]);
  });

  it("rejects lucide-react outside the icons folder", async () => {
    const messages = await restrictedImportMessages(
      'import { ThumbsUp } from "lucide-react";',
      MODULE_FILE,
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("`@/components/icons/Icon`");
  });

  it("accepts lucide-react inside the icons folder", async () => {
    const messages = await restrictedImportMessages(
      'import { ThumbsUp } from "lucide-react";',
      ICON_REGISTRY,
    );

    expect(messages).toEqual([]);
  });

  it("keeps the other patterns inside the icons folder", async () => {
    const messages = await restrictedImportMessages(
      'import { FeedbackPrompt } from "@/modules/feedback/FeedbackPrompt";',
      ICON_REGISTRY,
    );

    expect(messages).toHaveLength(1);
  });
});
