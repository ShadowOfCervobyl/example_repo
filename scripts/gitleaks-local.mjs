#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const result = spawnSync("gitleaks", ["detect", "--source", ".", "--redact"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error?.code === "ENOENT") {
  console.warn(
    "[gitleaks] CLI not installed — skipping local scan (GitHub Actions runs Gitleaks on every push/PR).",
  );
  process.exit(0);
}

process.exit(result.status ?? 1);
