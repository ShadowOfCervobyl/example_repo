// eslint.config.js — ESLint Flat Config (ESLint 10+)
// Docs: https://eslint.org/docs/latest/use/configure/configuration-files-new

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextPlugin from "@next/eslint-plugin-next";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import jsxA11y from "@htmlacademy/eslint-plugin-jsx-a11y";

// Import boundaries (tech/architecture.md, Boundaries and their checks). One list holds every
// import pattern, and `boundaryRules` gives each scope below its whole list, because a later block's
// options replace an earlier block's for the files it matches. eslint.config.test.ts has an import
// that must fail and one that must pass for each pattern.
const MODULE_MESSAGE =
  "Use another module only through `@/modules/<name>` (its index.ts), never a file inside it; inside a module, import its own files with a relative path that stays inside it.";

const IMPORT_PATTERNS = [
  { regex: "^@/modules/[^/]+/", message: MODULE_MESSAGE },
  // The same file by a relative path, such as ../modules/<name>/<file> from src/app or
  // ../../src/modules/<name>/<file> from tests/. The segment must be "modules", so not node_modules.
  { regex: "^(?:\\.\\.?/)+(?:[^/]+/)*modules/[^/]+/", message: MODULE_MESSAGE },
];

const LUCIDE_PATTERN = {
  regex: "^lucide-react(?:/|$)",
  message:
    "Icons come only from the registry: render `Icon` from `@/components/icons/Icon`, and add a new icon to `src/components/icons/icon-registry.ts`.",
};

// A file in a module's own folder is at depth 1, a file one folder below it at depth 2, and so on;
// from depth n, n steps up (`../`, each with any number of `./` before it) leave the module.
// Files deeper than MODULE_DEPTH are not checked.
const MODULE_DEPTH = 6;
const leavesModule = (depth) => ({
  regex: `^(?:(?:\\./)*\\.\\./){${depth}}`,
  message:
    "This relative path leaves the module: import another module through `@/modules/<name>` and shared code through `@/`.",
});

// no-restricted-imports reads import and export declarations only, so `import()` (next/dynamic
// uses it) gets the same patterns here. An esquery regex cannot hold "/", hence \x2F.
const importCall = ({ regex, message }) => ({
  selector: `ImportExpression[source.value=/${regex.replaceAll("/", "\\x2F")}/]`,
  message,
});

// React adds px to a bare number for these style properties, not for lineHeight, flex*, opacity,
// zIndex, fontWeight or order. check-ui reads strings, so a number in an inline JSX style is checked
// here; a style object declared outside the JSX attribute is not.
const LENGTH_PROPERTY =
  "^(?:(?:padding|margin|inset)(?:[A-Z]\\w*)?|width|height|(?:min|max)[A-Z]\\w*|top|right|bottom|left|gap|rowGap|columnGap|fontSize|letterSpacing|border(?:Top|Right|Bottom|Left|Block|Inline|Start|End)*(?:Width|Radius)|outlineWidth|outlineOffset)$";
const STYLE_LENGTH = `JSXAttribute[name.name="style"] ObjectExpression > Property[key.name=/${LENGTH_PROPERTY}/]`;
const NON_ZERO_NUMBER = "[raw=/^\\.?\\d/][value!=0]";
const STYLE_MESSAGE =
  "A number for a length in `style` becomes a px value: use a token, as a Tailwind class or from `@/styles/tokens`.";
const STYLE_SELECTORS = [
  { selector: `${STYLE_LENGTH} > Literal.value${NON_ZERO_NUMBER}`, message: STYLE_MESSAGE },
  {
    selector: `${STYLE_LENGTH} > UnaryExpression.value[operator="-"] > Literal.argument${NON_ZERO_NUMBER}`,
    message: STYLE_MESSAGE,
  },
];

// No barrel files: a barrel can only be an index file, so every index file in src/ is an error
// except a module's index.ts, its public API. Checked on the file, not on the imports.
const BARREL_SELECTOR = {
  selector: "Program",
  message:
    "No barrel files: delete this index file and import the file you need, such as `@/components/ui/Button`; only `src/modules/<name>/index.ts` may exist.",
};

/** Both boundary rules for one scope: the icons folder, a depth inside a module, an index file. */
function boundaryRules({ inIcons = false, depth = 0, isIndex = false } = {}) {
  const patterns = [
    ...IMPORT_PATTERNS,
    ...(inIcons ? [] : [LUCIDE_PATTERN]),
    ...(depth > 0 ? [leavesModule(depth)] : []),
  ];
  return {
    "no-restricted-imports": ["error", { patterns }],
    "no-restricted-syntax": [
      "error",
      ...(isIndex ? [BARREL_SELECTOR] : []),
      ...patterns.map(importCall),
      ...STYLE_SELECTORS,
    ],
  };
}

const SOURCE = "{ts,tsx,js,jsx,mts,cts,mjs,cjs}";
const ICONS = "src/components/icons/";
const PUBLIC_API = "src/modules/*/index.ts";
const DEPTHS = Array.from({ length: MODULE_DEPTH }, (_, index) => index + 1);
const inModule = (depth) => `src/modules/*/${"*/".repeat(depth - 1)}`;

// All code first, then the narrower scopes; the index-file blocks come last.
const BOUNDARY_BLOCKS = [
  { rules: boundaryRules() },
  { files: [`${ICONS}**`], rules: boundaryRules({ inIcons: true }) },
  ...DEPTHS.map((depth) => ({ files: [`${inModule(depth)}*`], rules: boundaryRules({ depth }) })),
  {
    files: [`src/**/index.${SOURCE}`],
    ignores: [PUBLIC_API],
    rules: boundaryRules({ isIndex: true }),
  },
  { files: [`${ICONS}**/index.${SOURCE}`], rules: boundaryRules({ inIcons: true, isIndex: true }) },
  ...DEPTHS.map((depth) => ({
    files: [`${inModule(depth)}index.${SOURCE}`],
    ignores: [PUBLIC_API],
    rules: boundaryRules({ depth, isIndex: true }),
  })),
];

export default tseslint.config(
  // Base JS recommended
  js.configs.recommended,

  // TypeScript
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // React
  {
    plugins: {
      "@next/next": nextPlugin,
      "react-hooks": reactHooksPlugin,
      "jsx-a11y": jsxA11y,
    },
    rules: {
      // React
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",

      // Accessibility (non-negotiable)
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/anchor-is-valid": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-role": "error",
      "jsx-a11y/interactive-supports-focus": "error",
      "jsx-a11y/no-autofocus": "error",

      // TypeScript
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-floating-promises": "error",

      // Code quality
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
      "no-var": "error",
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },

  // Next's document conventions apply to web UI. Email renders standalone HTML.
  {
    files: ["src/{app,components,modules}/**/*.{tsx,jsx}"],
    rules: nextPlugin.configs.recommended.rules,
  },

  // Import boundaries, dynamic imports, barrel files and inline style lengths (see above).
  ...BOUNDARY_BLOCKS,

  // Size and complexity limits (errors). Test files are exempt from the two size rules only.
  {
    rules: {
      "max-lines-per-function": ["error", { max: 50, skipBlankLines: true, skipComments: true }],
      "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
      complexity: ["error", 10],
      "max-depth": ["error", 3],
      "max-params": ["error", 4],
    },
  },
  {
    files: ["**/*.test.*", "**/*.spec.*", "tests/**"],
    rules: {
      "max-lines-per-function": "off",
      "max-lines": "off",
    },
  },

  // Plain JS (scripts, configs): Node globals, no type-aware rules (not in tsconfig).
  {
    files: ["**/*.{js,mjs,cjs}"],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: {
      ...tseslint.configs.disableTypeChecked.languageOptions,
      globals: {
        process: "readonly",
        console: "readonly",
        URL: "readonly",
        Buffer: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
      },
    },
  },

  // Ignore build outputs and generated files
  {
    ignores: [
      ".next/**",
      "next-env.d.ts",
      "out/**",
      "dist/**",
      "node_modules/**",
      "coverage/**",
      // Generated by `npm run tokens:build`; `npm run tokens:check` guards their content.
      "src/styles/tokens.{css,ts}",
    ],
  },
);
