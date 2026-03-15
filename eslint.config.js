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
            "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
            "@typescript-eslint/consistent-type-imports": ["error", { "prefer": "type-imports" }],
            "@typescript-eslint/no-floating-promises": "error",

            // Code quality
            "no-console": ["warn", { "allow": ["warn", "error"] }],
            "prefer-const": "error",
            "no-var": "error",
        },
        settings: {
            react: {
                version: "detect",
            },
        },
    },

    // Ignore build outputs and generated files
    {
        ignores: [
            ".next/**",
            "out/**",
            "dist/**",
            "node_modules/**",
            "*.config.js",  // Allow config files to be less strict
            "scripts/**",   // Scripts can use console.log
        ],
    }
);
