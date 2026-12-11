// Source text helpers for the checks that read code.

const STRING = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"`;
const TEMPLATE = String.raw`\x60(?:[^\x60\\]|\\.)*\x60`;
const BLOCK_COMMENT = String.raw`\/\*[\s\S]*?(?:\*\/|$)`;
const LINE_COMMENT = String.raw`\/\/[^\n]*`;
const TOKENS = {
  css: new RegExp(`${STRING}|${BLOCK_COMMENT}`, "g"),
  ts: new RegExp(`${STRING}|${TEMPLATE}|${BLOCK_COMMENT}|${LINE_COMMENT}`, "g"),
};

/**
 * `text` with every comment blanked out. Strings stay, and so do line breaks and
 * columns, so positions found in the result hold for the original. `language` is
 * "css" (block comments only) or "ts".
 */
export function stripComments(text, language) {
  return text.replace(TOKENS[language], (token) =>
    token.startsWith("/") ? token.replace(/[^\n]/g, " ") : token,
  );
}
