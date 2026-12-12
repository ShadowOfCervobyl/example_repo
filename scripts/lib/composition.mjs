import ts from "typescript";

function approved(source) {
  const names = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    if (
      !/^@\/(?:components\/(?:ui|icons|patterns)\/[\w/-]+|modules\/[\w-]+)$/.test(
        statement.moduleSpecifier.text,
      )
    )
      continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const item of bindings.elements) names.add(item.name.text);
    }
  }
  return names;
}

function checkTag(node, names) {
  const tag = node.tagName.getText();
  if (!names.has(tag)) return "Import " + tag + " from a shared component or a public module.";
  for (const prop of node.attributes.properties) {
    if (
      ts.isJsxSpreadAttribute(prop) ||
      /^(?:style|className|css|sx|dangerouslySetInnerHTML)$/.test(prop.name.getText())
    )
      return "Move visual props into a shared component variant.";
  }
}

export function violations(text) {
  const source = ts.createSourceFile("page.tsx", text, ts.ScriptTarget.Latest, true);
  const names = approved(source);
  const results = [];
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const message = checkTag(node, names);
      if (message)
        results.push({
          line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
          message,
        });
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return results;
}
