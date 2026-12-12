import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const core = [
  "gam",
  "repo-skills",
  "hygiene",
  "ci",
  "project-context",
  "ponytail",
  "deslop",
  "unslop",
  "orwell-writing",
  "caveman",
  "token-efficiency",
  "repo-memory",
  "context-budget",
];
const lock = "docs/skills-lock.json";
const read = (path) => readFileSync(path, "utf8");
const body = (name) =>
  read(".agents/skills/" + name + "/SKILL.md")
    .split("\n---\n")
    .slice(1)
    .join("\n---\n")
    .trim();

export function contract() {
  return core
    .map((name) => body(name).replaceAll("(guide.md)", "(.agents/skills/" + name + "/guide.md)"))
    .join("\n\n");
}

const rules = {
  "product-management": /prd|roadmap|prioriti|persona|market fit|product|stories|backlog|issues/i,
  "product-definition": /phase 0|new product|product\//i,
  grilling: /ambigui|clarif|grill/i,
  "plan-a-change": /plan|proposal|migration|feature/i,
  "diagnosing-bugs": /bug|repair|\bfix|broken|slow|regress|failure|retr(?:y|ies)|time(?:d )?out/i,
  "codebase-design": /architecture|\badr\b|decisions\/|module|api|refactor/i,
  "project-architecture": /tech\/|architecture|module|\badr\b|api/i,
  "project-stack": /stack|package\.json|framework|runtime|platform|dependency/i,
  "project-design":
    /design(?!ers?\b|\s+(?:an?\s+)?(?:authenticated\s+)?api\b)|component|page|screen|brand|ui\b|src\/app/i,
  "analytics-tracking": /tracking|analytics|metric|event|funnel/i,
  "design-system":
    /design(?!ers?\b|\s+(?:an?\s+)?(?:authenticated\s+)?api\b)|component|page|screen|token|theme|ui\b|src\/app/i,
  "visual-design": /redesign|brand|layout|visual|identity|typography/i,
  accessibility: /accessib|component|page|screen|ui\b|wcag|src\/app/i,
  platforms: /\bios\b|android|macos|\bnative\b|mobile|landing page|swift|kotlin/i,
  "data-systems": /storage|cache|database|schema|migration|sql|redis|retrieval/i,
  delivery:
    /\b(?:delivery|staging|promot\w*|hotfix|audit|vulnerabil\w*)\b|deploy|reliability|observability|telemetry|ci\b|workflows\/|infra\/|release/i,
  assurance:
    /analytics|event|\bauth(?:enticat|ori[sz]|\b)|vulnerabil|audit|payment|security|privacy|tracking|consent|personal data|telemetry|schema|migration/i,
  engineering: /api|refactor|performance|src\/|implement|feature/i,
  knowledge: /memory|context|documentation|learning|skill/i,
  discovery: /research|evidence|competitive|competitor|compare/i,
  growth: /pricing|launch|conversion|seo|acquisition|competitor/i,
  media: /\b(?:motion|audio|video|image|animation)/i,
  tdd: /repair|retr(?:y|ies)|time(?:d )?out|component|tracking|analytics|event|test|implement|\bfix|feature|src\/|scripts\/|behavior|behaviour/i,
  "independent-review": /review|sign.off/i,
  "repo-memory": /handoff|memory/i,
  "context-budget": /compact|context|long task/i,
  "frontend-design": /phase 1|design direction/i,
};
export function route(task) {
  const lookup =
    /--intent=lookup\b|\b(which file|where is|look up|locate)\b/i.test(task) &&
    !rules["diagnosing-bugs"].test(task) &&
    !/\b(plan|verification|pricing|accessibility|change|update|implement|test|review|add|replace|refactor|debug|retry|timeout)\b/i.test(
      task,
    );
  const optionalForLookup = [
    "tdd",
    "engineering",
    "project-design",
    "design-system",
    "accessibility",
  ];
  return Object.keys(rules).filter(
    (name) => rules[name].test(task) && !(lookup && optionalForLookup.includes(name)),
  );
}

export function resolveSkills(args) {
  const explicit = args.filter((arg) => arg.startsWith("--skill=")).map((arg) => arg.slice(8));
  const task = args
    .filter((arg) => !arg.startsWith("--skill="))
    .join(" ")
    .replaceAll("\\", "/");
  const names = new Set([...core, ...route(task), ...explicit]);
  return [...names].map((name) => {
    const required = core.includes(name);
    if (!required && !Object.hasOwn(rules, name)) throw new Error("Unknown skill " + name);
    const path = ".agents/skills/" + name + "/SKILL.md";
    if (!existsSync(path)) throw new Error("Missing " + path);
    const reason = required
      ? "mandatory"
      : explicit.includes(name)
        ? "explicit"
        : "matched " + rules[name].source;
    return { name, path, reason };
  });
}

function blob(path) {
  const data = readFileSync(path);
  return (
    "git:sha1:" +
    createHash("sha1")
      .update("blob " + data.length + "\0")
      .update(data)
      .digest("hex")
  );
}

export function snapshot() {
  const paths = execFileSync(
    "git",
    [
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
      "--",
      "AGENTS.md",
      "package.json",
      "tech",
      "design",
      "product",
      "docs/*.md",
      ".agents/skills",
      "scripts/repo-skills.mjs",
      "scripts/gam.py",
      "src/modules/*/index.ts",
      "src/components/*.tsx",
      "platforms",
      ".github/workflows/ci.yml",
      "scripts/ci",
      "scripts/platforms",
      ".nvmrc",
      "eslint.config.js",
      "vitest.config.ts",
    ],
    { encoding: "utf8" },
  )
    .split("\0")
    .filter(Boolean);
  const watched = paths.filter(
    (path) => !/^docs\/(?:memory|plans|research)\//.test(path) && !path.includes(".test."),
  );
  return Object.fromEntries(
    watched
      .filter((path) => existsSync(path))
      .sort()
      .map((path) => [path, blob(path)]),
  );
}

export function stale(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((key) => before[key] !== after[key])
    .sort();
}

export function packet(args) {
  const task = resolveSkills(args).slice(core.length);
  const blocks = [contract(), "Task skills: " + task.map((s) => s.name).join(", ")];
  if (args.includes("--start") || args.includes("--load") || args.includes("--brief")) {
    for (const skill of task) {
      const guide = skill.path.replace("SKILL.md", "guide.md");
      blocks.push(skill.path + "\n" + body(skill.name).replaceAll("(guide.md)", "(" + guide + ")"));
      if (args.includes("--load") && existsSync(guide)) blocks.push(read(guide));
    }
  }
  return blocks.join("\n\n") + "\n";
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trimEnd();

function currentRevision() {
  const oid = git("status", "--porcelain=v2", "--branch", "-uno").split("\n")[0].split(" ")[2];
  return oid === "(initial)" ? null : oid;
}

function state() {
  const revision = currentRevision();
  const status = git("status", "--short", "--branch", "--untracked-files=all");
  const digest = createHash("sha256")
    .update(revision + "\n" + status)
    .digest("hex");
  return { revision, status, digest };
}

function section(path, heading) {
  const full = read(path);
  const start = full.indexOf("## " + heading + "\n");
  if (start < 0) return full;
  const end = full.indexOf("\n## ", start);
  return full.slice(start, end < 0 ? undefined : end).trim();
}

function context() {
  const { revision, status, digest } = state();

  const progress = read("docs/memory/progress.md").trim();
  return (
    [
      "Entry " + revision,
      status.slice(0, 600),
      status.length > 600 ? "Status truncated. Inspect git status separately." : "",
      revision ? git("log", "-3", "--oneline") : "No commits yet.",
      "Decision paths",
      git("ls-files", "--cached", "--others", "--exclude-standard", "--", "tech/decisions/*.md"),
      "docs/development-plan.md",
      section("docs/development-plan.md", "Every task"),
      "docs/memory/progress.md (newest first)",
      progress.slice(0, 800),
      "Read the current phase and full latest handoff if truncated. No recorded gate means start at setup.",
      "Read-only finish: node scripts/repo-skills.mjs --close=" + digest,
    ].join("\n") + "\n"
  );
}

function closeSession(token) {
  const { revision, status, digest } = state();
  const unchanged = token === "--close=" + digest;
  const workflow = section("docs/workflow.md", "Read-only close");
  process.stdout.write(
    JSON.stringify({
      revision,
      status: status.slice(0, 600),
      truncated: status.length > 600,
      unchanged,
      workflow,
    }) + "\n",
  );
  if (!unchanged) process.exitCode = 1;
}

function invalidSkill(name) {
  try {
    return !body(name);
  } catch {
    return true;
  }
}

function main(args) {
  const missing = core.filter(invalidSkill);
  if (missing.length) {
    console.error(JSON.stringify({ status: "blocked", revision: currentRevision(), missing }));
    process.exitCode = 1;
    return;
  }
  if (args.at(0)?.startsWith("--close=")) {
    closeSession(args[0]);
    return;
  }
  if (args[0] === "--sync") {
    writeFileSync(lock, JSON.stringify(snapshot(), null, 2) + "\n");
    return;
  }
  const changes = stale(JSON.parse(read(lock)), snapshot());
  if (changes.length) {
    console.error(
      "Review affected project skills, then run npm run skills:sync. Changed: " +
        changes.join(", "),
    );
    process.exitCode = 1;
  }
  if (process.exitCode || args[0] === "--check") return;
  if (args.includes("--evidence")) {
    const skills = resolveSkills(args);
    process.stdout.write(
      JSON.stringify(
        skills.map((skill) => ({ ...skill, evidence: "" })),
        null,
        2,
      ) + "\n",
    );
    return;
  }

  process.stdout.write(packet(args));
  if (args.includes("--start")) process.stdout.write(context());
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2));
