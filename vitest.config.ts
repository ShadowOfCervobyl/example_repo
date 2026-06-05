import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    // Test environment — jsdom for React component tests.
    // Switch to 'node' for pure logic / API handler tests that don't need a DOM.
    environment: 'jsdom',

    // Path alias — mirrors tsconfig "paths" so @/ resolves correctly in tests.
    alias: {
      '@': path.resolve(__dirname, './src'),
    },

    // Coverage via v8 (fast, no instrumentation). Istanbul is also supported.
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'json-summary', 'lcov'],
      // 80% floor on all metrics — matches the CI coverage gate.
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
      exclude: [
        'node_modules/**',
        '.next/**',
        'tests/**',
        '**/*.config.*',
        '**/*.d.ts',
        'src/types/**',
      ],
    },

    // Security: never bind the Vitest API server to a non-localhost address.
    // CVE fix: path traversal + arbitrary file execution via the /__vitest__/ API when
    // the server is network-exposed. api: false disables the API server entirely in CI.
    // If you use `vitest --ui` locally, it binds to localhost only (the default).
    // Never run `vitest --ui --api.host=0.0.0.0` in shared or CI environments.
    api: false,
  },
})
