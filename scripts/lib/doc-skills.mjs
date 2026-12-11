// Rules for agent skills in .agents/skills/: frontmatter, size, the listing budget and the .claude link.
import { lstatSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { countLines, readTextOrUndefined } from "./files.mjs";
import { parseFrontmatter, splitFrontmatter } from "./frontmatter.mjs";

const SKILLS = ".agents/skills";
const LINK = ".claude/skills";
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEYS = ["name", "description", "license", "metadata", "disable-model-invocation"];
const LIMITS = { name: 64, description: 1024, body: 500, budget: 8000 };
const format = (count) => count.toLocaleString("en-US");

function skillFolders(root) {
  try {
    const entries = readdirSync(join(root, SKILLS), { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

function nameProblems(folder, name) {
  if (name === undefined) return [["has no `name`", `Add \`name: ${folder}\` to the frontmatter.`]];
  const problems = [];
  if (!NAME.test(name) || name.length > LIMITS.name) {
    const fix =
      "Use 1-64 lowercase letters and digits in words joined by single hyphens; rename the folder to match.";
    problems.push([`has the name \`${name}\`, which is not a valid skill name`, fix]);
  }
  if (name !== folder) {
    problems.push([
      `has the name \`${name}\` but sits in the folder \`${folder}\``,
      "Make the name and the folder name the same.",
    ]);
  }
  return problems;
}

function descriptionProblems(description) {
  if (description === undefined || description.trim() === "") {
    return [
      [
        "has no description",
        "Add a `description` that says what the skill does and when to use it.",
      ],
    ];
  }
  if (description.length <= LIMITS.description) return [];
  const length = format(description.length);
  return [
    [
      `has a description of ${length} characters; the limit is ${format(LIMITS.description)}`,
      "Shorten the description; move detail into the body.",
    ],
  ];
}

function keyProblems(entries) {
  const allowed = `allowed: ${KEYS.join(", ")}`;
  return [...entries.keys()]
    .filter((key) => !KEYS.includes(key))
    .map((key) => [
      `has the frontmatter key \`${key}\`, which is not allowed`,
      `Move it under \`metadata:\` or delete it (${allowed}).`,
    ]);
}

function bodyProblems(body) {
  const lines = countLines(body);
  if (lines <= LIMITS.body) return [];
  return [
    [
      `has a body of ${lines} lines; the limit is ${LIMITS.body}`,
      "Move detail into files next to SKILL.md and link to them.",
    ],
  ];
}

const asString = (value) => (typeof value === "string" ? value : undefined);

/** `{ problems, name, description }` for one SKILL.md; problems are [message, fix] pairs. */
export function readSkill(folder, source) {
  const parts = splitFrontmatter(source);
  if (parts === undefined) {
    const fix =
      "Start the file with a `---` block that holds `name` and `description`, closed by `---`.";
    return { problems: [["has no closed YAML frontmatter", fix]], name: "", description: "" };
  }
  const entries = parseFrontmatter(parts.yaml);
  const name = asString(entries.get("name"));
  const description = asString(entries.get("description"));
  const problems = [
    ...nameProblems(folder, name),
    ...descriptionProblems(description),
    ...keyProblems(entries),
    ...bodyProblems(parts.body),
  ];
  return { problems, name: name ?? "", description: description ?? "" };
}

function budgetFindings(skills) {
  const total = skills.reduce(
    (sum, skill) => sum + skill.name.length + skill.description.length + skill.file.length,
    0,
  );
  if (total <= LIMITS.budget) return [];
  const message = `skill names, descriptions and SKILL.md paths total ${format(total)} characters; the limit is ${format(LIMITS.budget)}.`;
  const fix = "Shorten descriptions (keep the words that trigger the skill) or merge skills.";
  return [{ file: SKILLS, rule: "skill-budget", message, fix }];
}

function realPath(path) {
  try {
    return realpathSync(path);
  } catch {
    return undefined;
  }
}

/** skill-link: .claude/skills is a link that resolves to .agents/skills. */
export function skillLinkFindings(root) {
  let exists = true;
  try {
    lstatSync(join(root, LINK));
  } catch {
    exists = false;
  }
  const target = realPath(join(root, SKILLS));
  if (exists && target !== undefined && realPath(join(root, LINK)) === target) return [];
  const message = exists ? `${LINK} does not resolve to ${SKILLS}.` : `${LINK} is missing.`;
  const fix = `Make it a symlink: \`ln -s ../${SKILLS} ${LINK}\` (move any skills it holds into ${SKILLS}/ first).`;
  return [{ file: LINK, rule: "skill-link", message, fix }];
}

/** skill and skill-budget findings for every .agents/skills/<folder>/SKILL.md. */
export function skillFindings(root) {
  const skills = [];
  for (const folder of skillFolders(root)) {
    const file = `${SKILLS}/${folder}/SKILL.md`;
    const source = readTextOrUndefined(join(root, file));
    if (source !== undefined) skills.push({ file, ...readSkill(folder, source) });
  }
  const findings = skills.flatMap(({ file, problems }) =>
    problems.map(([problem, fix]) => ({
      file,
      rule: "skill",
      message: `the skill ${problem}.`,
      fix,
    })),
  );
  return [...findings, ...budgetFindings(skills)];
}
