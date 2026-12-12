#!/usr/bin/env node
import { violations, visualOverrides } from "./lib/composition.mjs";
// Checks UI code. In the JavaScript, TypeScript and CSS files under src/, except the generated
// tokens, tests and the copy in src/content/strings.ts: no raw colours (hex, colour functions,
// named colours), absolute lengths (px, pt, pc, cm, mm, in, Q) or font stacks; use tokens.
// In src/content/strings.ts: no banned phrase from product/voice-and-tone.md.
import { join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { readTextOrUndefined, walkFiles } from "./lib/files.mjs";
import { stripComments } from "./lib/source.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/check-ui.mjs";
const VOICE_FILE = "product/voice-and-tone.md";
const STRINGS_FILE = "src/content/strings.ts";
const SCANNED = /\.(?:[cm]?[jt]sx?|css)$/;
// Not checked for raw values: the generated tokens, the UI strings file (copy, not styling; the
// banned-phrase rule reads it) and tests.
const EXEMPT =
  /^src\/styles\/tokens\.(?:css|ts)$|^src\/content\/strings\.ts$|\.(?:test|spec)\.[^/]+$/;
const NEW_TOKEN = "If no token fits, add one in design/tokens/ and run `npm run tokens:build`.";

const COLOR_FIX = `Use a color token: a Tailwind color class, or \`var(--color-…)\` in CSS. ${NEW_TOKEN}`;

const VALUE_RULES = [
  {
    rule: "raw-color",
    pattern:
      /(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|(?<![\w.$-])(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)?/g,
    describe: (value) => `raw color \`${value}\`.`,
    fix: COLOR_FIX,
  },
  {
    rule: "raw-px",
    pattern: /(?<![\w.])(?:\d+(?:\.\d+)?|\.\d+)(?:px|pt|pc|cm|mm|in|Q)(?!\w)/g,
    describe: (value) => `raw absolute length \`${value}\`.`,
    fix: `Use a spacing or size token instead of px, pt, pc, cm, mm, in or Q: a Tailwind scale class such as \`p-4\`, or \`var(--spacing-…)\` in CSS. ${NEW_TOKEN}`,
  },
];

// The CSS named colors. `transparent`, `currentColor` and the CSS-wide keywords are not among them.
const NAMED_COLORS = `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond
blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson
cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta
darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray
darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick
floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey
honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon
lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink
lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime
limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen
mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose
moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen
paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red
rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue
slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
whitesmoke yellow yellowgreen`.split(/\s+/);
const NAMES = NAMED_COLORS.join("|");
const NAMED_COLOR = new RegExp(String.raw`(?<![\w$.#/-])(?:${NAMES})(?![\w./-])`, "gi");
// A Tailwind arbitrary value such as `text-[red]` or `bg-[white]/50`.
const ARBITRARY_NAMED_COLOR = new RegExp(String.raw`(?<=-\[)(?:${NAMES})(?=\])`, "gi");
// Properties that take a color: CSS names, style-object keys and quoted keys.
const COLOR_PROPERTIES = [
  String.raw`-?(?:[a-z]+-)*color`, // color, background-color, border-top-color, caret-color, …
  String.raw`--(?:[\w-]+-)?color(?:-[\w-]+)?`, // custom properties such as --color-brand
  String.raw`[A-Za-z]\w*Color`, // backgroundColor, borderTopColor, accentColor, …
  "background(?:-image|Image)?",
  "border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?|(?:Top|Right|Bottom|Left|Block|Inline)(?:Start|End)?)?",
  "outline",
  "fill",
  "stroke",
  "text-decoration|textDecoration",
  "column-rule|columnRule",
  "(?:box|text)-shadow|(?:box|text)Shadow",
].join("|");
// A declaration's value: up to `;`, `,`, `}` or `]`, keeping strings and parentheses whole.
const PROPERTY_VALUE = String.raw`(?:"[^"]*"?|'[^']*'?|\x60[^\x60]*\x60?|\((?:[^()]|\([^()]*\))*\)?|[^;,{}\]"'\x60()])*`;
const COLOR_DECLARATION = new RegExp(
  String.raw`(?<![\w$.#-])(?:${COLOR_PROPERTIES})["'\x60]?\s*:\s*(${PROPERTY_VALUE})`,
  "gd",
);
const CSS_URL = /url\([^)]*\)?/gi;
// A TypeScript union such as `"red" | "blue"` is a type, not a value; color values have no `|`.
const STRING_LITERAL = /"[^"]*"?|'[^']*'?|`[^`]*`?/g;
const UNION_TYPE = /(?<!\|)\|(?!\|)/;
const NAMED_COLOR_FIX = `${COLOR_FIX} \`transparent\` and \`currentColor\` are fine.`;

const FONT_DECLARATIONS = [
  /\bfont-family\s*:\s*([^;}]*)/g,
  /\bfontFamily\s*:\s*["'`]([^"'`]*)["'`]?/g,
  /\bfontFamily\s*:\s*(\[[^\]]*\]?)/g,
  // A font family property such as `--font-body`; weights, sizes and styles are not families.
  /(?<![\w-])--font-(?!(?:weight|size|style)\b|family\s*:)[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*\s*:\s*([^;}]*)/g,
];
const FONT_KEYWORD = /^(?:var\(|inherit\b|initial\b|unset\b|revert\b)/;
const FONT_FIX = `Use a font token: \`var(--font-…)\` in CSS or a \`font-…\` Tailwind class. ${NEW_TOKEN}`;

const PHRASE_HEADING = /^##\s+banned phrases$/i;
const SECTION_END = /^#{1,2}\s/;
const BULLET = /^[-*+]\s+(.+)$/;
const PHRASE_FIX = `Reword the string; ${VOICE_FILE} says what to write instead.`;
const PHRASE_LIST_FIX = `Add a \`## Banned phrases\` section to ${VOICE_FILE}: one bullet per phrase, the phrase in backticks.`;

function fontFindings(at, line) {
  const findings = [];
  for (const pattern of FONT_DECLARATIONS) {
    for (const [declaration, value] of line.matchAll(pattern)) {
      if (value.trim() === "" || FONT_KEYWORD.test(value.trim())) continue;
      const message = `literal font stack \`${declaration.trim()}\`.`;
      findings.push({ ...at, rule: "raw-font", message, fix: FONT_FIX });
    }
  }
  return findings;
}

/** Named colors in the value of a color property or in a Tailwind arbitrary value, by column. */
function namedColorFindings(at, line) {
  const found = new Map();
  for (const declaration of line.matchAll(COLOR_DECLARATION)) {
    if (UNION_TYPE.test(declaration[1].replace(STRING_LITERAL, ""))) continue;
    const [start] = declaration.indices[1];
    const value = declaration[1].replace(CSS_URL, (url) => " ".repeat(url.length));
    for (const named of value.matchAll(NAMED_COLOR)) found.set(start + named.index, named[0]);
  }
  for (const named of line.matchAll(ARBITRARY_NAMED_COLOR)) found.set(named.index, named[0]);
  return [...found]
    .sort(([a], [b]) => a - b)
    .map(([, value]) => ({
      ...at,
      rule: "raw-color",
      message: `named color \`${value}\`.`,
      fix: NAMED_COLOR_FIX,
    }));
}

function lineFindings(file, line, number) {
  const at = { file, line: number };
  const findings = [];
  for (const { rule, pattern, describe, fix } of VALUE_RULES) {
    for (const [value] of line.matchAll(pattern)) {
      findings.push({ ...at, rule, message: describe(value), fix });
    }
  }
  return [...findings, ...namedColorFindings(at, line), ...fontFindings(at, line)];
}

function fileFindings(root, file) {
  const text = readTextOrUndefined(join(root, file)) ?? "";
  const code = stripComments(text, file.endsWith(".css") ? "css" : "ts");
  const raw = code.split("\n").flatMap((line, index) => lineFindings(file, line, index + 1));
  if (/\.[jt]sx$/.test(file)) {
    // Prefer a concrete value and its repair over a duplicate utility warning.
    const specific = new Set(raw.map((finding) => finding.line));
    for (const issue of visualOverrides(text)) {
      if (specific.has(issue.line) && issue.message.startsWith("Replace the arbitrary")) continue;
      raw.push({ ...issue, file, rule: "visual-token", fix: NEW_TOKEN });
    }
  }
  if (!/^src\/app\/(?:.*\/)?page\.[jt]sx?$/.test(file)) return raw;
  return [
    ...raw,
    ...violations(text).map(({ line, message }) => ({
      file,
      line,
      rule: "composition",
      message,
      fix: "Follow design/components.md and compose approved components.",
    })),
  ];
}

function phraseOf(bulletText) {
  const code = /`([^`]+)`/.exec(bulletText);
  return code ? code[1].trim() : bulletText.replace(/[.,;:!?]+$/, "").trim();
}

/** The phrases listed under `## Banned phrases`, or undefined when the heading is missing. */
function bannedPhrases(markdown) {
  const lines = markdown.split("\n").map((line) => line.trimEnd());
  const start = lines.findIndex((line) => PHRASE_HEADING.test(line));
  if (start === -1) return undefined;
  const end = lines.findIndex((line, index) => index > start && SECTION_END.test(line));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .map((line) => BULLET.exec(line))
    .filter((bullet) => bullet !== null)
    .map((bullet) => phraseOf(bullet[1]))
    .filter((phrase) => phrase !== "");
}

/** Case-insensitive; a phrase that starts with a letter or digit must start a word. */
function phrasePattern(phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordStart = /^[\p{L}\p{N}_]/u.test(phrase) ? String.raw`(?<![\p{L}\p{N}_])` : "";
  return new RegExp(wordStart + escaped, "iu");
}

function phraseFindings(strings, phrases) {
  const matchers = phrases.map((phrase) => ({ phrase, pattern: phrasePattern(phrase) }));
  const lines = stripComments(strings, "ts").split("\n");
  return lines.flatMap((line, index) =>
    matchers
      .filter(({ pattern }) => pattern.test(line))
      .map(({ phrase }) => ({
        file: STRINGS_FILE,
        line: index + 1,
        rule: "banned-phrase",
        message: `banned phrase "${phrase}".`,
        fix: PHRASE_FIX,
      })),
  );
}

function bannedPhraseFindings(root) {
  const voice = readTextOrUndefined(join(root, VOICE_FILE));
  const strings = readTextOrUndefined(join(root, STRINGS_FILE));
  const findings = [];
  if (strings === undefined) {
    const fix = `Create ${STRINGS_FILE} and keep user-facing copy in it.`;
    findings.push({
      file: STRINGS_FILE,
      rule: "banned-phrase",
      message: "the UI strings file is missing.",
      fix,
    });
  }
  if (voice === undefined) {
    const message = "the voice guide is missing, so banned phrases cannot be checked.";
    return [
      ...findings,
      { file: VOICE_FILE, rule: "banned-phrase", message, fix: PHRASE_LIST_FIX },
    ];
  }
  const phrases = bannedPhrases(voice);
  if (phrases === undefined) {
    const message = "no `## Banned phrases` heading.";
    return [
      ...findings,
      { file: VOICE_FILE, rule: "banned-phrase", message, fix: PHRASE_LIST_FIX },
    ];
  }
  return strings === undefined ? findings : phraseFindings(strings, phrases);
}

/** Findings for the tree at `root`, ordered by file and line. */
export function checkUi({ root = process.cwd() } = {}) {
  const files = walkFiles(root, { start: "src", skip: ["node_modules"] });
  const scanned = files.filter((file) => SCANNED.test(file) && !EXEMPT.test(file));
  const raw = scanned.flatMap((file) => fileFindings(root, file));
  return sortFindings([...raw, ...bannedPhraseFindings(root)]);
}

export async function main(argv, io) {
  if (argv.length > 0) return usageError(io.stderr, USAGE, `unknown arguments: ${argv.join(" ")}`);
  return report(NAME, checkUi({ root: io.cwd }), io.stdout);
}

await runIfEntry(import.meta.url, main);
