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

const syntaxMessages = (code: string, filePath: string) =>
  ruleMessages("no-restricted-syntax", code, filePath);

const BARREL_CODE = 'export { apiFetch } from "../api";\n';

const PAGE = "src/app/page.tsx";
const MODULE_FILE = "src/modules/feedback/FeedbackPrompt.tsx";
const ICON_REGISTRY = "src/components/icons/icon-registry.ts";

const MODULE_MESSAGE = "only through `@/modules/<name>`";
const LEAVES_MODULE = "leaves the module";
const ICON_MESSAGE = "`@/components/icons/Icon`";
const BARREL_MESSAGE = /^No barrel files: /;
const STYLE_MESSAGE = "becomes a px value";

/** Depth 1 is a file in the module's own folder, depth 2 a file one folder below it, and so on. */
const DEPTHS = [1, 2, 3, 4, 5, 6];
const billingFile = (depth: number) =>
  `src/modules/billing/${"parts/".repeat(depth - 1)}Invoice.tsx`;
const loadCode = (source: string) => `export const load = () => import("${source}");\n`;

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

  it.each([
    [PAGE, "../modules/feedback/FeedbackPrompt"],
    ["src/app/(shop)/cart/page.tsx", "../../../modules/feedback/FeedbackPrompt"],
    ["tests/integration/cart.integration.test.tsx", "../../src/modules/feedback/FeedbackPrompt"],
    [ICON_REGISTRY, "../../modules/feedback/FeedbackPrompt"],
  ])("rejects a relative path into another module's file, from %s", async (filePath, source) => {
    const messages = await importMessages(`import { FeedbackPrompt } from "${source}";`, filePath);

    expect(messages).toEqual([expect.stringContaining(MODULE_MESSAGE)]);
  });

  it.each(["../modules/feedback", "../lib/api"])(
    "accepts the relative path %s, which reaches no file inside a module",
    async (source) => {
      expect(await importMessages(`import { thing } from "${source}";`, PAGE)).toEqual([]);
    },
  );

  it.each(DEPTHS)("rejects a relative path out of a module, from depth %i", async (depth) => {
    const source = `${"../".repeat(depth)}feedback/FeedbackPrompt`;
    const messages = await importMessages(
      `import { FeedbackPrompt } from "${source}";`,
      billingFile(depth),
    );

    expect(messages).toEqual([expect.stringContaining(LEAVES_MODULE)]);
  });

  it.each([
    [1, "./../feedback/FeedbackPrompt"],
    [2, ".././../feedback/x"],
  ])(
    "rejects a path out of a module with ./ before a step up, from depth %i: %s",
    async (depth, source) => {
      const messages = await importMessages(
        `import { thing } from "${source}";`,
        billingFile(depth),
      );

      expect(messages).toEqual([expect.stringContaining(LEAVES_MODULE)]);
    },
  );

  it.each(["./sub/file", "../sibling"])(
    "accepts %s from depth 2, which stays inside the module",
    async (source) => {
      expect(await importMessages(`import { thing } from "${source}";`, billingFile(2))).toEqual(
        [],
      );
    },
  );

  it.each(DEPTHS)("accepts a relative path inside the module, from depth %i", async (depth) => {
    const source = depth === 1 ? "./Totals" : `${"../".repeat(depth - 1)}Totals`;

    expect(await importMessages(`import { Totals } from "${source}";`, billingFile(depth))).toEqual(
      [],
    );
  });

  it("rejects a relative path from a module to shared code, and names the alias", async () => {
    const messages = await importMessages(
      'import { apiFetch } from "../../lib/api";',
      billingFile(1),
    );

    expect(messages).toEqual([expect.stringContaining("shared code through `@/`")]);
  });
});

describe("eslint.config.js dynamic imports", { timeout: 60_000 }, () => {
  it.each([
    [PAGE, "@/modules/feedback/FeedbackPrompt", MODULE_MESSAGE],
    [PAGE, "../modules/feedback/FeedbackPrompt", MODULE_MESSAGE],
    [MODULE_FILE, "lucide-react", ICON_MESSAGE],
    [ICON_REGISTRY, "@/modules/feedback/FeedbackPrompt", MODULE_MESSAGE],
  ])("rejects import() in %s of %s", async (filePath, source, message) => {
    expect(await syntaxMessages(loadCode(source), filePath)).toEqual([
      expect.stringContaining(message),
    ]);
  });

  it("rejects next/dynamic loading a file inside another module", async () => {
    const code = [
      'import dynamic from "next/dynamic";',
      'export const Prompt = dynamic(() => import("@/modules/feedback/FeedbackPrompt"));',
    ].join("\n");

    expect(await syntaxMessages(code, PAGE)).toEqual([expect.stringContaining(MODULE_MESSAGE)]);
  });

  it.each(DEPTHS)("rejects import() out of a module, from depth %i", async (depth) => {
    const source = `${"../".repeat(depth)}feedback/FeedbackPrompt`;

    expect(await syntaxMessages(loadCode(source), billingFile(depth))).toEqual([
      expect.stringContaining(LEAVES_MODULE),
    ]);
  });

  it.each([
    [1, "./../feedback/FeedbackPrompt"],
    [2, ".././../feedback/x"],
  ])(
    "rejects import() out of a module with ./ before a step up, from depth %i: %s",
    async (depth, source) => {
      expect(await syntaxMessages(loadCode(source), billingFile(depth))).toEqual([
        expect.stringContaining(LEAVES_MODULE),
      ]);
    },
  );

  it.each(["./sub/file", "../sibling"])(
    "accepts import() of %s from depth 2, which stays inside the module",
    async (source) => {
      expect(await syntaxMessages(loadCode(source), billingFile(2))).toEqual([]);
    },
  );

  it.each([
    [PAGE, "@/modules/feedback"],
    [MODULE_FILE, "./FeedbackPrompt"],
    [ICON_REGISTRY, "lucide-react"],
  ])("accepts import() in %s of %s", async (filePath, source) => {
    expect(await syntaxMessages(loadCode(source), filePath)).toEqual([]);
  });
});

describe("eslint.config.js inline style lengths", { timeout: 60_000 }, () => {
  const box = (style: string) => `export const Box = () => <div style=${style} />;\n`;

  it.each([
    ["a number", "{{ padding: 16 }}"],
    ["a multi-line object", "{{\n  color: tokens.color,\n  marginTop: 8,\n}}"],
    ["a negative number", "{{ marginTop: -8 }}"],
  ])("rejects a length given as %s", async (_label, style) => {
    expect(await syntaxMessages(box(style), PAGE)).toEqual([
      expect.stringContaining(STYLE_MESSAGE),
    ]);
  });

  it.each(["{{ padding: 0 }}", "{{ lineHeight: 1.5 }}", "{{ padding: space.x }}"])(
    "accepts style=%s",
    async (style) => {
      expect(await syntaxMessages(box(style), PAGE)).toEqual([]);
    },
  );
});

describe("eslint.config.js no-restricted-syntax scopes", { timeout: 60_000 }, () => {
  it("reports both the import() and the style length in a .tsx file", async () => {
    const code = `${loadCode("@/modules/feedback/FeedbackPrompt")}export const Box = () => <div style={{ padding: 16 }} />;\n`;
    const messages = await syntaxMessages(code, PAGE);

    expect(messages).toHaveLength(2);
    expect(messages).toEqual(
      expect.arrayContaining([
        expect.stringContaining(MODULE_MESSAGE),
        expect.stringContaining(STYLE_MESSAGE),
      ]),
    );
  });

  it.each([
    ["src/lib/payments/index.ts", "@/modules/feedback/FeedbackPrompt", MODULE_MESSAGE],
    ["src/modules/billing/parts/index.ts", "../../feedback/FeedbackPrompt", LEAVES_MODULE],
  ])(
    "reports both the barrel and the import() on the index file %s",
    async (filePath, source, message) => {
      const messages = await syntaxMessages(loadCode(source), filePath);

      expect(messages).toHaveLength(2);
      expect(messages).toEqual(
        expect.arrayContaining([
          expect.stringMatching(BARREL_MESSAGE),
          expect.stringContaining(message),
        ]),
      );
    },
  );

  it("reports an index file in the icons folder as a barrel, not its lucide-react import()", async () => {
    const messages = await syntaxMessages(
      loadCode("lucide-react"),
      "src/components/icons/index.ts",
    );

    expect(messages).toEqual([expect.stringMatching(BARREL_MESSAGE)]);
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
