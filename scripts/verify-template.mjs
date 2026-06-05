#!/usr/bin/env node
/**
 * Lightweight template-repo doc consistency checks.
 * Run via: npm run ci:verify-template
 */

import { existsSync, readFileSync } from "node:fs";

const failures = [];

function read(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
}

function includes(haystack, needle, message) {
  if (!haystack.includes(needle)) {
    failures.push(message);
  }
}

function excludes(haystack, pattern, message) {
  if (pattern.test(haystack)) {
    failures.push(message);
  }
}

if (!existsSync("docs/template-customization.md")) {
  failures.push("missing docs/template-customization.md");
}

if (!existsSync("docs/compliance-checklist.md")) {
  failures.push("missing docs/compliance-checklist.md");
}

if (!existsSync(".template-ci")) {
  failures.push("missing .template-ci marker (template phase)");
}

const designSystem = read("design/design-system-central.md");
excludes(
  designSystem,
  /--color-text-primary/,
  "legacy --color-text-primary in design-system-central.md",
);

const huskyPreCommit = read(".husky/pre-commit");
const huskyPrePush = read(".husky/pre-push");
const huskyCombined = `${huskyPreCommit}\n${huskyPrePush}`;
excludes(
  huskyCombined,
  /emergency.*no-verify|bypass.*no-verify/i,
  "husky hooks must not document --no-verify bypass",
);

const packageJson = read("package.json");
includes(packageJson, "--max-warnings 0", "package.json lint script must use --max-warnings 0");

const developmentPlan = read("docs/development-plan.md");
includes(
  developmentPlan,
  "Skill routing and token efficiency",
  "development-plan.md §11 skills-first policy missing",
);

if (failures.length > 0) {
  console.error("ci:verify-template failed:\n");
  for (const item of failures) {
    console.error(`  - ${item}`);
  }
  process.exit(1);
}

console.log("ci:verify-template passed.");
