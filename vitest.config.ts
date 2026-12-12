import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // Compile JSX for tests and coverage; tsconfig keeps it ("preserve") for Next.js.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    // Two suites, each failing when it finds no test. Unit tests sit next to their code: in src/,
    // in scripts/, and at the root for the config files there (`npm run test`). Integration
    // tests sit in tests/integration (`npm run test:integration`). tests/e2e belongs to Playwright.
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["{src,scripts}/**/*.{test,spec}.?(c|m)[jt]s?(x)", "*.test.?(c|m)[jt]s"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.{test,spec}.?(c|m)[jt]s?(x)"],
        },
      },
    ],

    // Test environment — jsdom for React component tests.
    // Tests without a DOM (all of scripts/) start with a `// @vitest-environment node` comment.
    environment: "jsdom",

    // Path alias — mirrors tsconfig "paths" so @/ resolves correctly in tests.
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },

    // `.only` passes locally but fails the run when CI is set, so a focused test never merges.
    allowOnly: !process.env.CI,

    // Coverage via v8 (fast, no instrumentation). Istanbul is also supported.
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "json-summary", "lcov"],
      // Every source file in the app and the repo checks counts, tested or not.
      include: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}", "scripts/**/*.{ts,js,mjs,cjs}"],
      // 80% floor on all metrics — matches the CI coverage gate.
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
      exclude: [
        // Test files and the shared test helper are not product code.
        "**/*.{test,spec}.*",
        "scripts/test-support.mjs",
        // Type-only files hold no runtime code.
        "**/*.d.ts",
        "src/types/**",
        // Generated data (npm run tokens:build); tokens:check guards it.
        "src/styles/tokens.ts",
      ],
    },

    // Security: GHSA-5xrq-8626-4rwp — path traversal + arbitrary file read/execution when
    // the Vitest API server is bound to a non-localhost address. Fixed in vitest >=4.1.0.
    // api:false disables the API server entirely in CI (safest option).
    // For local --ui usage the server binds to localhost only (safe default).
    // Never run `vitest --ui --api.host=0.0.0.0` in shared or CI environments.
    api: false,
  },
});
