// eslint.config.js — ESLint Flat Config (ESLint 9+)
// Docs: https://eslint.org/docs/latest/use/configure/configuration-files-new

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";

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
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      "jsx-a11y": jsxA11y,
    },
    rules: {
      // React
      "react/react-in-jsx-scope": "off", // Not needed with Next.js
      "react/prop-types": "off", // TypeScript handles this
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // Accessibility (non-negotiable)
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/anchor-is-valid": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-role": "error",
      "jsx-a11y/interactive-supports-focus": "error",
      "jsx-a11y/no-autofocus": "warn",

      // TypeScript
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-floating-promises": "error",

      // Code quality
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
      "no-var": "error",

      // No barrel file imports — import directly from source files, not from index re-exports.
      // This prevents accidental full-module imports and keeps the dependency graph explicit.
      // See CLAUDE.md § Architecture Rules.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^@\\/components\\/index$",
              message: "Import directly from the component file, not from a barrel index.",
            },
            {
              regex: "^@\\/lib\\/index$",
              message: "Import directly from the lib file, not from a barrel index.",
            },
            {
              regex: "^@\\/hooks\\/index$",
              message: "Import directly from the hook file, not from a barrel index.",
            },
          ],
        },
      ],
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },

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
    ignores: [".next/**", "next-env.d.ts", "out/**", "dist/**", "node_modules/**", "coverage/**"],
  },
);
