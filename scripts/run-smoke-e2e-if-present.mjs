#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function hasE2eSpecs(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return false;
  }

  for (const entry of entries) {
    const path = join(dir, entry);
    const stats = statSync(path);
    if (stats.isDirectory() && hasE2eSpecs(path)) {
      return true;
    }
    if (entry.endsWith(".spec.ts")) {
      return true;
    }
  }

  return false;
}

if (!hasE2eSpecs("tests/e2e")) {
  process.stdout.write("[smoke-e2e] No E2E tests found — skipping smoke suite.\n");
  process.exit(0);
}

const result = spawnSync("npm", ["run", "test:e2e:smoke"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

process.exit(result.status ?? 1);
