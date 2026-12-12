// @vitest-environment node
import { ESLint } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

// Fixture tests for the boundaries in eslint.config.js: for each rule, code that must fail and
// code that must pass, linted as if it were the named file. Some of those files do not exist,
// and the TypeScript project service opens only files on disk, so the fixtures are linted
// without type information; these rules need none.
const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfig: tseslint.configs.disableTypeChecked,
});

async function ruleMessages(ruleId: string, code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  const messages = result?.messages ?? [];
  expect(messages.filter((message) => message.fatal)).toEqual([]);
  return messages.filter((message) => message.ruleId === ruleId).map((message) => message.message);
}

const importMessages = (code: string, filePath: string) =>
  ruleMessages("no-restricted-imports", code, filePath);

const BARREL_CODE = 'export { apiFetch } from "../api";\n';

const PAGE = "src/app/page.tsx";
const MODULE_FILE = "src/modules/feedback/FeedbackPrompt.tsx";
const ICON_REGISTRY = "src/components/icons/icon-registry.ts";

describe("eslint.config.js import boundaries", { timeout: 60_000 }, () => {
  it("rejects a file inside another module", async () => {
    const messages = await importMessages(
      'import { FeedbackPrompt } from "@/modules/feedback/FeedbackPrompt";',
      PAGE,
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("only through `@/modules/<name>`");
  });

  it("accepts a module's public API", async () => {
    const messages = await importMessages(
      'import { FeedbackPrompt } from "@/modules/feedback";',
      PAGE,
    );

    expect(messages).toEqual([]);
  });

  it.each([
    'import { env } from "@/env";',
    'import { Header } from "@/components/Header";',
    'import { STRINGS } from "@/content/strings";',
  ])("accepts a file directly in a folder: %s", async (code) => {
    expect(await importMessages(code, PAGE)).toEqual([]);
  });

  it("rejects lucide-react outside the icons folder", async () => {
    const messages = await importMessages('import { ThumbsUp } from "lucide-react";', MODULE_FILE);

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("`@/components/icons/Icon`");
  });

  it("accepts lucide-react inside the icons folder", async () => {
    const messages = await importMessages(
      'import { ThumbsUp } from "lucide-react";',
      ICON_REGISTRY,
    );

    expect(messages).toEqual([]);
  });

  it("keeps the other patterns inside the icons folder", async () => {
    const messages = await importMessages(
      'import { FeedbackPrompt } from "@/modules/feedback/FeedbackPrompt";',
      ICON_REGISTRY,
    );

    expect(messages).toHaveLength(1);
  });
});

describe("eslint.config.js barrel files", { timeout: 60_000 }, () => {
  it.each([
    "src/lib/payments/index.ts",
    "src/components/ui/index.ts",
    "src/content/legal/index.js",
  ])("rejects the index file %s", async (filePath) => {
    const messages = await ruleMessages("no-restricted-syntax", BARREL_CODE, filePath);

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("only `src/modules/<name>/index.ts` may exist");
  });

  it("rejects an index file nested inside a module, with a message that fits it", async () => {
    const messages = await ruleMessages(
      "no-restricted-syntax",
      BARREL_CODE,
      "src/modules/feedback/sub/index.ts",
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatch(/^No barrel files: /);
  });

  it("accepts a module's index.ts, its public API", async () => {
    const messages = await ruleMessages(
      "no-restricted-syntax",
      'export { FeedbackPrompt } from "./FeedbackPrompt";\n',
      "src/modules/feedback/index.ts",
    );

    expect(messages).toEqual([]);
  });
});
