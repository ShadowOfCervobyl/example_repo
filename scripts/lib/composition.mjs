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

function styleLength(property) {
  if (!ts.isPropertyAssignment(property)) return false;
  const name = property.name.getText().replaceAll(/["']/g, "");
  if (
    !/^(?:(?:min|max)?(?:Width|Height)|padding\w*|margin\w*|gap|rowGap|columnGap|top|left|right|bottom|border\w*(?:Width|Radius)|fontSize|letterSpacing)$/i.test(
      name,
    )
  )
    return false;
  const value = property.initializer;
  return (
    (ts.isNumericLiteral(value) || ts.isPrefixUnaryExpression(value)) &&
    /^-?(?:\d+\.?\d*|\.\d+)$/.test(value.getText()) &&
    Number(value.getText()) !== 0
  );
}

function literalPaint(key, value) {
  return (
    /^(?:fill|stroke|color|stopColor|floodColor)$/.test(key) &&
    ts.isStringLiteral(value) &&
    /^[a-z]+$/i.test(value.text) &&
    !/^(?:none|currentColor|inherit|transparent)$/i.test(value.text)
  );
}

function arbitraryUtility(key, value) {
  return (
    key === "className" && ts.isStringLiteral(value) && /-\[(?!var\(|--)[^\]]+\]/.test(value.text)
  );
}

function sharedStyle(node, styles) {
  if (!ts.isJsxAttribute(node) || !node.initializer) return;
  const key = node.name.getText();
  const value = ts.isJsxExpression(node.initializer)
    ? node.initializer.expression
    : node.initializer;
  if (!value) return;
  if (literalPaint(key, value)) return "Replace the literal SVG paint with a color token.";
  if (key === "style" && ts.isIdentifier(value) && styles.has(value.text))
    return "Replace numeric lengths in the referenced style object with tokens.";
  if (arbitraryUtility(key, value))
    return "Replace the arbitrary utility with a shared token class.";
}

export function visualOverrides(text) {
  const source = ts.createSourceFile("component.tsx", text, ts.ScriptTarget.Latest, true);
  const styles = new Set();
  const results = [];
  function collect(node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      ts.isObjectLiteralExpression(node.initializer) &&
      node.initializer.properties.some(styleLength)
    )
      styles.add(node.name.getText());
    ts.forEachChild(node, collect);
  }
  function inspect(node) {
    const message = sharedStyle(node, styles);
    if (message)
      results.push({
        line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
        message,
      });
    ts.forEachChild(node, inspect);
  }
  collect(source);
  inspect(source);
  return results;
}
