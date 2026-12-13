// Rules for agent skills in .agents/skills/: frontmatter, size, the listing budget, the .claude link
// and the Skills list of AGENTS.md.
import { lstatSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { countLines, readTextOrUndefined } from "./files.mjs";
import { parseFrontmatter, splitFrontmatter } from "./frontmatter.mjs";
import { inlineCode, listItems, markdownLines, sectionLines } from "./markdown.mjs";

const SKILLS = ".agents/skills";
const SKILL_FILE = "SKILL.md";
const AGENTS = "AGENTS.md";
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

/**
 * `{ problems, name, description }` for one SKILL.md; problems are [message, fix] pairs, with the
 * line number third when there is one.
 */
function readSkill(folder, source) {
  const parts = splitFrontmatter(source);
  if (parts === undefined) {
    const fix =
      "Start the file with a `---` block that holds `name` and `description`, closed by `---`.";
    return { problems: [["has no closed YAML frontmatter", fix]], name: "", description: "" };
  }
  const { entries, problems: unread } = parseFrontmatter(parts.yaml);
  const name = asString(entries.get("name"));
  const description = asString(entries.get("description"));
  const problems = [
    // Line 1 is the opening `---`, so the frontmatter's line `index` is line index + 2.
    ...unread.map(({ index, problem, fix }) => [problem, fix, index + 2]),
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

/** The text of `<folder>/SKILL.md`, spelled in exactly that case, or undefined. */
function skillSource(root, folder) {
  const names = skillFolderEntries(join(root, SKILLS, folder));
  return names.includes(SKILL_FILE)
    ? readTextOrUndefined(join(root, SKILLS, folder, SKILL_FILE))
    : undefined;
}

function skillFolderEntries(path) {
  try {
    return readdirSync(path);
  } catch {
    return [];
  }
}

function missingSkillFinding(folder) {
  return {
    file: `${SKILLS}/${folder}`,
    rule: "skill",
    message: `the folder has no readable \`${SKILL_FILE}\` (in capitals), so agents do not see a skill here.`,
    fix: `Add \`${SKILL_FILE}\` with the skill's frontmatter, or move the folder out of ${SKILLS}/.`,
  };
}

/** The skills in .agents/skills/ (`{ folder, file, ...readSkill }`) and the folders without one. */
function readSkills(root) {
  const skills = [];
  const missing = [];
  for (const folder of skillFolders(root)) {
    const file = `${SKILLS}/${folder}/${SKILL_FILE}`;
    const source = skillSource(root, folder);
    if (source === undefined) missing.push(folder);
    else skills.push({ folder, file, ...readSkill(folder, source) });
  }
  return { skills, missing };
}

/** The `## Skills` section of AGENTS.md: its heading line and the names its list gives, with lines. */
function skillsSection(text) {
  const section = sectionLines(
    markdownLines(text),
    (heading) => heading.level === 2 && heading.text === "Skills",
  );
  if (section === undefined) return { names: [] };
  const names = (listItems(section) ?? [])
    .map((item) => ({ name: inlineCode(item.text)[0], line: item.number }))
    .filter((item) => item.name !== undefined);
  return { heading: section[0].number, names };
}

function unknownSkillFinding({ name, line }) {
  return {
    file: AGENTS,
    line,
    rule: "skill-list",
    message: `the Skills list names \`${name}\`, but \`${SKILLS}/${name}/${SKILL_FILE}\` does not exist.`,
    fix: `Spell the name as its folder in ${SKILLS}/ is spelled, or remove the item.`,
  };
}

function unlistedSkillFinding(folder, heading) {
  return {
    file: AGENTS,
    ...(heading === undefined ? {} : { line: heading }),
    rule: "skill-list",
    message: `the Skills list does not name the skill \`${folder}\` (\`${SKILLS}/${folder}/${SKILL_FILE}\`), so agents are not told when to use it.`,
    fix: `Add an item for it under \`## Skills\` in ${AGENTS}: its name in backticks, then when to use it.`,
  };
}

/** skill-list: the Skills list of AGENTS.md names shared skills. Project skills are discovered locally. */
function skillListFindings(root, skills) {
  const text = readTextOrUndefined(join(root, AGENTS));
  if (text === undefined) return [];
  const { heading, names } = skillsSection(text);
  const folders = skills.map((skill) => skill.folder);
  const listed = new Set(names.map((item) => item.name));
  return [
    ...names.filter((item) => !folders.includes(item.name)).map(unknownSkillFinding),
    ...folders
      .filter((folder) => !listed.has(folder) && !/^project-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(folder))
      .map((folder) => unlistedSkillFinding(folder, heading)),
  ];
}

/** skill, skill-budget and skill-list findings for the folders in .agents/skills/. */
export function skillFindings(root) {
  const { skills, missing } = readSkills(root);
  const findings = skills.flatMap(({ file, problems }) =>
    problems.map(([problem, fix, line]) => ({
      file,
      ...(line === undefined ? {} : { line }),
      rule: "skill",
      message: `the skill ${problem}.`,
      fix,
    })),
  );
  return [
    ...findings,
    ...missing.map(missingSkillFinding),
    ...budgetFindings(skills),
    ...skillListFindings(root, skills),
  ];
}
