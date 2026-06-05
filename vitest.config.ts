import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    // Allow empty suites during early project setup; remove once tests exist.
    passWithNoTests: true,

    // Test environment — jsdom for React component tests.
    // Switch to 'node' for pure logic / API handler tests that don't need a DOM.
    environment: "jsdom",

    // Path alias — mirrors tsconfig "paths" so @/ resolves correctly in tests.
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },

    // Coverage via v8 (fast, no instrumentation). Istanbul is also supported.
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "json-summary", "lcov"],
      // 80% floor on all metrics — matches the CI coverage gate.
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
      exclude: [
        "node_modules/**",
        ".next/**",
        "tests/**",
        "**/*.config.*",
        "**/*.d.ts",
        "src/types/**",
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
