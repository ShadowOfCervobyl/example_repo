// Line rules for one Markdown file: npm scripts, repo paths, links, home paths, phase-0 markers, naming.
import { existsSync, readdirSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative } from "node:path";
import { readTextOrUndefined } from "./files.mjs";
import { inlineCode, linkTargets, markdownLines } from "./markdown.mjs";

const PLAN_FILE = /^docs\/plans\/(?!README\.md$)/;
const SKILL_FOLDER = /^\.agents\/skills\/[^/]+(?=\/)/;
const NAMED_FOLDER = /^(?:docs|product|design|tech|infra)\//;
const KEBAB_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const NPM_RUN = /\bnpm\s+run(?:\s+-\S*)*(?:\s+(\S+))?/g;
const NPM_PLACEHOLDER = /[<>{}[\]$*|]/;
const PATH_PLACEHOLDER = /[<>*{}$\s]/;
const URL_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const HOME_PATH = /(?<![\w.~-])\/(?:Users|home)\/[A-Za-z0-9._-]+/g;
const PHASE_0 = /TODO\(phase-0\)/g;
const MODULE_ENDINGS = [
  "",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".json",
  "/index.ts",
  "/index.tsx",
  "/index.js",
];

const PACKAGE_FIX = "Restore package.json with a `scripts` object; the npm-script rule reads it.";

/** `{ scripts }` from package.json, or `{ problem }` when it is missing or not JSON. */
function readScripts(root) {
  const text = readTextOrUndefined(join(root, "package.json"));
  if (text === undefined) return { problem: "package.json is missing." };
  try {
    return { scripts: new Set(Object.keys(JSON.parse(text)?.scripts ?? {})) };
  } catch {
    return { problem: "package.json is not valid JSON." };
  }
}

/** Shared state for the line rules: root, gate, top-level names, npm scripts (or the problem). */
export function refContext(root, gate) {
  return { root, gate, topLevel: new Set(readdirSync(root)), ...readScripts(root) };
}

/** One npm-script finding when package.json cannot be read. */
export function packageFindings(context) {
  if (context.problem === undefined) return [];
  return [{ file: "package.json", rule: "npm-script", message: context.problem, fix: PACKAGE_FIX }];
}

function scriptName(token) {
  return token.replace(/^["'`(]+/, "").replace(/["'`).,;:!?]+$/, "");
}

function npmFindings(scripts, at, text) {
  if (scripts === undefined) return [];
  const findings = [];
  for (const [, token] of text.matchAll(NPM_RUN)) {
    const name = token === undefined ? "" : scriptName(token);
    if (name === "" || NPM_PLACEHOLDER.test(name) || scripts.has(name)) continue;
    findings.push({
      ...at,
      rule: "npm-script",
      message: `\`npm run ${name}\` names no script in package.json.`,
      fix: "Use a script that package.json defines (`npm run` lists them), or add the script.",
    });
  }
  return findings;
}

/** The root-relative path a backticked token names, or undefined when it is not a repo path. */
export function repoPath(token, topLevel) {
  const bare = token.replace(/#.*$/, "").replace(/:\d+(?::\d+)?$/, "");
  if (bare.includes(":") || PATH_PLACEHOLDER.test(bare)) return undefined;
  const path = bare.startsWith("@/") ? `src/${bare.slice(2)}` : bare;
  return topLevel.has(path.split("/")[0]) ? path : undefined;
}

/** True when `path` stays inside the repository at `root`. */
function inside(root, path) {
  const fromRoot = relative(root, path);
  return !fromRoot.startsWith("..") && !isAbsolute(fromRoot);
}

/**
 * Whether the path exists from `base`, a folder in the repository at `root`. An `@/` token is an
 * import specifier, so it may leave out the extension or `/index`. A path that leaves the
 * repository (`docs/../../x`) does not count, as for links.
 */
function pathExists({ root, base }, token, path) {
  const endings = token.startsWith("@/") ? MODULE_ENDINGS : [""];
  return endings.some((ending) => {
    const resolved = join(root, base, `${path}${ending}`);
    return inside(root, resolved) && existsSync(resolved);
  });
}

/** Where a path is read from: the repo root, and in a skill's files also the skill's folder. */
function pathBases(file) {
  const skill = SKILL_FOLDER.exec(file)?.[0];
  return skill === undefined
    ? { bases: [""], from: "the repo root" }
    : { bases: ["", skill], from: "the repo root or from the skill's folder" };
}

function pathFindings(context, at, text) {
  const { bases, from } = pathBases(at.file);
  const findings = [];
  for (const token of inlineCode(text)) {
    const path = repoPath(token, context.topLevel);
    if (path === undefined) continue;
    if (bases.some((base) => pathExists({ root: context.root, base }, token, path))) continue;
    findings.push({
      ...at,
      rule: "path",
      message: `\`${token}\` names a repo path that does not exist.`,
      fix: `Correct the path (it is read from ${from}), or drop the backticks if it is not a path.`,
    });
  }
  return findings;
}

function decoded(target) {
  try {
    return decodeURIComponent(target);
  } catch {
    return target;
  }
}

/** Why a link target does not resolve ("missing" or "outside"), or undefined when it does. */
export function linkProblem(root, file, target) {
  if (target.startsWith("#") || target.startsWith("//") || URL_SCHEME.test(target))
    return undefined;
  const path = decoded(target.replace(/[#?].*$/, ""));
  if (path === "") return undefined;
  const resolved = path.startsWith("/") ? join(root, path) : join(root, dirname(file), path);
  if (!inside(root, resolved)) return "outside";
  return existsSync(resolved) ? undefined : "missing";
}

function linkFindings(root, at, text) {
  const findings = [];
  for (const target of linkTargets(text)) {
    const problem = linkProblem(root, at.file, target);
    if (problem === undefined) continue;
    const where = problem === "outside" ? "points outside the repository" : "does not resolve";
    findings.push({
      ...at,
      rule: "link",
      message: `link target \`${target}\` ${where}.`,
      fix: "Point the link at an existing file, relative to this file's folder (or `/` for the repo root).",
    });
  }
  return findings;
}

function homeFindings(at, text) {
  return [...text.matchAll(HOME_PATH)].map(([path]) => ({
    ...at,
    rule: "home-path",
    message: `\`${path}\` is a path inside someone's home folder.`,
    fix: "Use a repo-relative path or a placeholder such as `<repo>/` or `~/`.",
  }));
}

function phaseFindings(context, at, text) {
  if (context.gate !== "product" || !at.file.startsWith("product/")) return [];
  return [...text.matchAll(PHASE_0)].map(() => ({
    ...at,
    rule: "phase-0",
    message: "an open `TODO(phase-0)` blocks the product gate.",
    fix: "Fill in the section with the user (phase 0 of the plan), then delete the marker.",
  }));
}

function lineFindings(context, file, line) {
  const at = { file, line: line.number };
  const prose = line.fenced
    ? []
    : [...pathFindings(context, at, line.text), ...linkFindings(context.root, at, line.text)];
  return [
    ...npmFindings(context.scripts, at, line.text),
    ...prose,
    ...homeFindings(at, line.text),
    ...phaseFindings(context, at, line.text),
  ];
}

/** `My_File.md` -> `my-file.md`. */
function kebabName(name) {
  const words = name
    .replace(/\.md$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .split(/[^a-z0-9]+/);
  return `${words.filter((word) => word !== "").join("-")}.md`;
}

function namingFindings(file) {
  const name = basename(file);
  if (!NAMED_FOLDER.test(file) || name === "README.md" || KEBAB_FILE.test(name)) return [];
  return [
    {
      file,
      rule: "naming",
      message: `\`${name}\` is not a kebab-case file name.`,
      fix: `Rename it to \`${kebabName(name)}\` (lowercase words joined by hyphens) and update links to it.`,
    },
  ];
}

/**
 * Findings for one Markdown file. Working documents in docs/plans/ get the naming and home-path
 * rules only: they name paths, scripts and links that do not exist yet.
 */
export function markdownFindings(context, file) {
  const text = readTextOrUndefined(join(context.root, file)) ?? "";
  const plan = PLAN_FILE.test(file);
  const findings = markdownLines(text).flatMap((line) =>
    plan ? homeFindings({ file, line: line.number }, line.text) : lineFindings(context, file, line),
  );
  return [...namingFindings(file), ...findings];
}
