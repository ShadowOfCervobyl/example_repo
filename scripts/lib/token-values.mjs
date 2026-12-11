// Validates DTCG token values by $type and writes them as CSS.

const REFERENCE = /^\{([^{}]+)\}$/;
const HEX = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const DIMENSION = /^-?(?:\d+|\d*\.\d+)(?:px|rem|em|%)$/;
const DURATION = /^(?:\d+|\d*\.\d+)(?:ms|s)$/;
const SEMANTIC_TIERS = new Set(["semantic", "component"]);
const COMPOSITE = new Set([
  "strokeStyle",
  "border",
  "transition",
  "shadow",
  "gradient",
  "typography",
]);
const WEIGHTS = new Map(
  Object.entries({
    ...{ thin: 100, hairline: 100, "extra-light": 200, "ultra-light": 200, light: 300 },
    ...{ normal: 400, regular: 400, book: 400, medium: 500, "semi-bold": 600, "demi-bold": 600 },
    ...{ bold: 700, "extra-bold": 800, "ultra-bold": 800, black: 900, heavy: 900 },
    ...{ "extra-black": 950, "ultra-black": 950 },
  }),
);

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
const isName = (value) => typeof value === "string" && value.trim() !== "";
const matching = (pattern) => (value) =>
  typeof value === "string" && pattern.test(value) ? value : undefined;
const isCurve = (value) =>
  Array.isArray(value) &&
  value.length === 4 &&
  value.every(isNumber) &&
  [value[0], value[2]].every((x) => x >= 0 && x <= 1);
const quoteFamily = (name) => (/^[A-Za-z-]+$/.test(name) ? name : JSON.stringify(name));

/** Per type: what a value must be, `parse` (the value TypeScript gets, or undefined) and `css`. */
const TYPES = new Map(
  Object.entries({
    color: { expect: "a hex color (#rgb, #rgba, #rrggbb or #rrggbbaa)", parse: matching(HEX) },
    dimension: { expect: "a number with px, rem, em or %", parse: matching(DIMENSION) },
    duration: { expect: "a number with ms or s", parse: matching(DURATION) },
    number: { expect: "a JSON number", parse: (value) => (isNumber(value) ? value : undefined) },
    fontWeight: {
      expect: "a number from 1 to 1000 or a DTCG weight keyword such as semi-bold",
      parse: (value) =>
        isNumber(value) && value >= 1 && value <= 1000 ? value : WEIGHTS.get(value),
    },
    fontFamily: {
      expect: "a font name or a non-empty list of font names",
      parse: (value) =>
        isName(value) || (Array.isArray(value) && value.length > 0 && value.every(isName))
          ? value
          : undefined,
      css: (value) => [value].flat().map(quoteFamily).join(", "),
    },
    cubicBezier: {
      expect: "four numbers [x1, y1, x2, y2] with x1 and x2 from 0 to 1",
      parse: (value) => (isCurve(value) ? value : undefined),
      css: (value) => `cubic-bezier(${value.join(", ")})`,
    },
  }),
);

/** The token path a `{a.b.c}` value points at, else undefined. */
export function referenceOf(value) {
  return typeof value === "string" ? REFERENCE.exec(value)?.[1] : undefined;
}

/** The CSS text of a valid, parsed value of `type`. */
export function cssValue(type, parsed) {
  return TYPES.get(type).css?.(parsed) ?? String(parsed);
}

function typeProblem(token) {
  const { path, type } = token;
  if (type === undefined) {
    const fix = 'Add "$type" to the token or to a group above it.';
    return {
      rule: "token-type",
      message: `"${path}" has no $type, and no group above it sets one.`,
      fix,
    };
  }
  if (COMPOSITE.has(type)) {
    const message = `"${path}" has $type "${type}", which build-tokens cannot write yet.`;
    const fix =
      "Split it into simple tokens (color, dimension, duration, number), or teach scripts/build-tokens.mjs the type, with a test.";
    return { rule: "token-type", message, fix };
  }
  if (TYPES.has(type)) return undefined;
  const fix = `Use one of these $type values: ${[...TYPES.keys()].join(", ")}.`;
  return { rule: "token-type", message: `"${path}" has an unknown $type "${type}".`, fix };
}

function valueProblem(token) {
  const { path, type, node, segments } = token;
  if (!("$value" in node)) {
    return {
      rule: "token-value",
      message: `"${path}" has no $value.`,
      fix: 'Give it a "$value", or delete it.',
    };
  }
  const reference = referenceOf(node.$value);
  if (reference === undefined && SEMANTIC_TIERS.has(segments[0]) && type === "color") {
    const message = `"${path}" is a ${segments[0]} color with a raw value.`;
    const fix = 'Point it at a primitive color: "{primitive.color.<name>}".';
    return { rule: "token-value", message, fix };
  }
  if (reference !== undefined || TYPES.get(type).parse(node.$value) !== undefined) return undefined;
  const message = `"${path}" has $value ${JSON.stringify(node.$value)}; a ${type} needs ${TYPES.get(type).expect}.`;
  const fix = `Write ${TYPES.get(type).expect}, or reference another token: "{group.token}".`;
  return { rule: "token-value", message, fix };
}

/**
 * Checks each token's type and value. Sets `reference` (target path) or `parsed` on valid tokens
 * and `broken` on invalid ones; returns the findings.
 */
export function validateTokens(tokens) {
  const findings = [];
  for (const token of tokens.values()) {
    const problem = typeProblem(token) ?? valueProblem(token);
    if (problem !== undefined) {
      token.broken = true;
      findings.push({ file: token.file, ...problem });
      continue;
    }
    token.reference = referenceOf(token.node.$value);
    if (token.reference === undefined)
      token.parsed = TYPES.get(token.type).parse(token.node.$value);
  }
  return findings;
}
