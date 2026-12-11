// Resolves `{a.b.c}` references between validated tokens and reports broken ones.

const BROKEN = Symbol("broken");
const FIX = "Point the reference at an existing token of the same type: {group.token}.";

function targetProblem(token, target, tokens) {
  const ref = `{${token.reference}}`;
  if (target === undefined) {
    const isGroup = [...tokens.keys()].some((path) => path.startsWith(`${token.reference}.`));
    const what = isGroup ? "a group, not a token" : "not defined";
    return `"${token.path}" references ${ref}, which is ${what}.`;
  }
  if (!target.broken && target.type !== token.type) {
    return `"${token.path}" is a ${token.type} but references ${ref}, a ${target.type}.`;
  }
  return undefined;
}

function reportCycle(members, state) {
  const loop = [...members, members[0]].join(" -> ");
  for (const path of members) {
    const { file } = state.tokens.get(path);
    const message = `"${path}" is part of a reference cycle: ${loop}.`;
    const fix = "Break the cycle: give one of these tokens a literal value.";
    state.findings.push({ file, rule: "token-reference", message, fix });
    state.resolved.set(path, BROKEN);
  }
}

function follow(token, stack, state) {
  const target = state.tokens.get(token.reference);
  const problem = targetProblem(token, target, state.tokens);
  if (problem !== undefined) {
    state.findings.push({ file: token.file, rule: "token-reference", message: problem, fix: FIX });
    return BROKEN;
  }
  return resolve(token.reference, stack, state);
}

function resolve(path, stack, state) {
  if (state.resolved.has(path)) return state.resolved.get(path);
  if (stack.includes(path)) {
    reportCycle(stack.slice(stack.indexOf(path)), state);
    return BROKEN;
  }
  const token = state.tokens.get(path);
  let value = token.parsed;
  if (token.broken) value = BROKEN;
  else if (token.reference !== undefined) value = follow(token, [...stack, path], state);
  if (!state.resolved.has(path)) state.resolved.set(path, value);
  return state.resolved.get(path);
}

/**
 * The final value of every token whose references all resolve, by path; a finding for each
 * reference that is missing, names a group, changes type or closes a cycle. A token that only
 * points at a broken one gets no finding of its own.
 */
export function resolveReferences(tokens) {
  const state = { tokens, resolved: new Map(), findings: [] };
  for (const path of tokens.keys()) resolve(path, [], state);
  const values = new Map([...state.resolved].filter(([, value]) => value !== BROKEN));
  return { values, findings: state.findings };
}
