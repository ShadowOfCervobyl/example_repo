// Rules for the agent entry files: AGENTS.md and CLAUDE.md sizes, and the pointer files of other tools.
import { join } from "node:path";
import { countLines, readTextOrUndefined } from "./files.mjs";

const AGENTS = "AGENTS.md";
const CLAUDE = "CLAUDE.md";
const LIMITS = { agentsLines: 150, agentsBytes: 9216, claudeBytes: 1024, pairBytes: 10240 };
const GEMINI = ".gemini/settings.json";
const POINTERS = [GEMINI, ".github/copilot-instructions.md", ".cursor/rules/agents.mdc"];
const POINTER_LINES = 5;
/** Words that state a rule, whole words in any case; `’` is the typographic apostrophe. */
const RULE_WORD = /\b(?:must|never|always|should|only|required|do\s+not|don['’]t)\b/i;
const TRIM_FIX =
  "Move detail into docs/ and link to it; keep only what an agent needs on every task.";

const format = (count) => count.toLocaleString("en-US");
const sizeFinding = (file, message, fix = TRIM_FIX) => ({ file, rule: "entry-size", message, fix });

function agentsFindings(text) {
  if (text === undefined) {
    return [
      sizeFinding(
        AGENTS,
        "AGENTS.md is missing.",
        "Create AGENTS.md: the rules every agent reads first.",
      ),
    ];
  }
  const findings = [];
  const lines = countLines(text);
  const bytes = Buffer.byteLength(text);
  if (lines > LIMITS.agentsLines) {
    findings.push(
      sizeFinding(AGENTS, `AGENTS.md has ${lines} lines; the limit is ${LIMITS.agentsLines}.`),
    );
  }
  if (bytes > LIMITS.agentsBytes) {
    const limit = format(LIMITS.agentsBytes);
    findings.push(
      sizeFinding(AGENTS, `AGENTS.md is ${format(bytes)} bytes; the limit is ${limit}.`),
    );
  }
  return findings;
}

function claudeFindings(text) {
  if (text === undefined) {
    return [
      sizeFinding(
        CLAUDE,
        "CLAUDE.md is missing.",
        "Create CLAUDE.md that points Claude Code at AGENTS.md.",
      ),
    ];
  }
  const bytes = Buffer.byteLength(text);
  if (bytes <= LIMITS.claudeBytes) return [];
  const message = `CLAUDE.md is ${format(bytes)} bytes; the limit is ${format(LIMITS.claudeBytes)}.`;
  return [
    sizeFinding(
      CLAUDE,
      message,
      "Keep CLAUDE.md to a pointer at AGENTS.md plus Claude-only notes.",
    ),
  ];
}

function pairFindings(agents, claude) {
  if (agents === undefined || claude === undefined) return [];
  const bytes = Buffer.byteLength(agents) + Buffer.byteLength(claude);
  if (bytes < LIMITS.pairBytes) return [];
  const limit = format(LIMITS.pairBytes);
  const message = `AGENTS.md and CLAUDE.md together are ${format(bytes)} bytes; they must stay under ${limit}.`;
  return [sizeFinding(AGENTS, message)];
}

/** entry-size: AGENTS.md <= 150 lines and 9,216 bytes, CLAUDE.md <= 1,024 bytes, both < 10,240 bytes. */
export function entrySizeFindings(root) {
  const agents = readTextOrUndefined(join(root, AGENTS));
  const claude = readTextOrUndefined(join(root, CLAUDE));
  return [...agentsFindings(agents), ...claudeFindings(claude), ...pairFindings(agents, claude)];
}

/** The names in `context.fileName` (a string or an array). */
function contextFileNames(settings) {
  const names = settings?.context?.fileName;
  return Array.isArray(names) ? names : [names];
}

const POINTER_FIX =
  "Keep the file a short pointer to AGENTS.md: at most 5 lines, no rules of its own.";
const GEMINI_FIX = 'Write `{ "context": { "fileName": ["AGENTS.md"] } }`.';

function geminiProblems(text) {
  let settings;
  try {
    settings = JSON.parse(text);
  } catch {
    return { stop: true, problems: [{ problem: "is not valid JSON", fix: GEMINI_FIX }] };
  }
  if (contextFileNames(settings).includes("AGENTS.md")) return { stop: false, problems: [] };
  const problem = "does not list AGENTS.md in `context.fileName`";
  return { stop: false, problems: [{ problem, fix: GEMINI_FIX }] };
}

function pointerProblems(file, text) {
  const gemini = file === GEMINI ? geminiProblems(text) : { stop: false, problems: [] };
  if (gemini.stop) return gemini.problems;
  const problems = [];
  const lines = countLines(text);
  if (lines > POINTER_LINES)
    problems.push(`has ${lines} lines; a pointer has at most ${POINTER_LINES}`);
  if (!text.includes("AGENTS.md")) problems.push("does not mention AGENTS.md");
  const word = RULE_WORD.exec(text);
  if (word !== null) problems.push(`states a rule ("${word[0]}"); rules belong in AGENTS.md`);
  return [...problems.map((problem) => ({ problem, fix: POINTER_FIX })), ...gemini.problems];
}

function missingPointer(file) {
  return {
    problem: "is missing",
    fix: `Create ${file}: a short pointer that says to read AGENTS.md.`,
  };
}

/** pointer: each tool's instructions file exists, is short and points at AGENTS.md. */
export function pointerFindings(root) {
  return POINTERS.flatMap((file) => {
    const text = readTextOrUndefined(join(root, file));
    const problems = text === undefined ? [missingPointer(file)] : pointerProblems(file, text);
    return problems.map(({ problem, fix }) => ({
      file,
      rule: "pointer",
      message: `the pointer file ${problem}.`,
      fix,
    }));
  });
}
