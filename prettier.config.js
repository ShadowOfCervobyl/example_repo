// prettier.config.js
// Docs: https://prettier.io/docs/en/configuration.html

/** @type {import('prettier').Config} */
export default {
    // Line length — keep AI-generated code readable
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: true,
    singleQuote: false, // Use double quotes — easier for AI to copy/paste strings
    quoteProps: "as-needed",
    jsxSingleQuote: false,
    trailingComma: "all",
    bracketSpacing: true,
    bracketSameLine: false,
    arrowParens: "always",
    endOfLine: "lf",

    // Plugin overrides per file type
    overrides: [
        {
            files: ["*.json", "*.json5"],
            options: { tabWidth: 2 },
        },
        {
            files: ["*.md", "*.mdx"],
            options: {
                printWidth: 80,
                proseWrap: "always",
            },
        },
        {
            files: ["*.css"],
            options: { singleQuote: false },
        },
    ],
};
