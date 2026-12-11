#!/usr/bin/env node
// Checks UI code. In src/**/*.{ts,tsx,css}: no raw colours, px lengths or font stacks (use tokens).
// In src/content/strings.ts: no banned phrase from product/voice-and-tone.md.
import { join } from "node:path";
import { checkName, report, runIfEntry, sortFindings, usageError } from "./lib/cli.mjs";
import { readTextOrUndefined, walkFiles } from "./lib/files.mjs";
import { stripComments } from "./lib/source.mjs";

const NAME = checkName(import.meta.url);
const USAGE = "node scripts/check-ui.mjs";
const VOICE_FILE = "product/voice-and-tone.md";
const STRINGS_FILE = "src/content/strings.ts";
const SCANNED = /\.(?:tsx?|css)$/;
const EXEMPT = /^src\/styles\/tokens\.(?:css|ts)$|\.(?:test|spec)\.[^/]+$/;
const NEW_TOKEN = "If no token fits, add one in design/tokens/ and run `npm run tokens:build`.";

const VALUE_RULES = [
  {
    rule: "raw-color",
    pattern:
      /(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|(?<![\w.$-])(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)?/g,
    describe: (value) => `raw color \`${value}\`.`,
    fix: `Use a color token: a Tailwind color class, or \`var(--color-…)\` in CSS. ${NEW_TOKEN}`,
  },
  {
    rule: "raw-px",
    pattern: /(?<![\w.])(?:\d+(?:\.\d+)?|\.\d+)px(?!\w)/g,
    describe: (value) => `raw pixel length \`${value}\`.`,
    fix: `Use a spacing or size token: a Tailwind scale class such as \`p-4\`, or \`var(--spacing-…)\` in CSS. ${NEW_TOKEN}`,
  },
];

const FONT_DECLARATIONS = [
  /\bfont-family\s*:\s*([^;}]*)/g,
  /\bfontFamily\s*:\s*["'`]([^"'`]*)["'`]?/g,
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

function lineFindings(file, line, number) {
  const at = { file, line: number };
  const findings = [];
  for (const { rule, pattern, describe, fix } of VALUE_RULES) {
    for (const [value] of line.matchAll(pattern)) {
      findings.push({ ...at, rule, message: describe(value), fix });
    }
  }
  return [...findings, ...fontFindings(at, line)];
}

function fileFindings(root, file) {
  const text = readTextOrUndefined(join(root, file)) ?? "";
  const code = stripComments(text, file.endsWith(".css") ? "css" : "ts");
  return code.split("\n").flatMap((line, index) => lineFindings(file, line, index + 1));
}

function phraseOf(bulletText) {
  const code = /`([^`]+)`/.exec(bulletText);
  return code ? code[1].trim() : bulletText.replace(/[.,;:!?]+$/, "").trim();
}

/** The phrases listed under `## Banned phrases`, or undefined when the heading is missing. */
export function bannedPhrases(markdown) {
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
