// @vitest-environment node
import { describe, expect, it } from "vitest";
import { stripComments } from "./source.mjs";

describe("stripComments in TypeScript", () => {
  it("blanks line and block comments but keeps line breaks and columns", () => {
    const text = 'const a = 1; // note #fff\n/* one\n   two */ const b = "x";\n';
    const stripped = stripComments(text, "ts");
    expect(stripped).toBe(
      `const a = 1; ${" ".repeat(12)}\n${" ".repeat(6)}\n${" ".repeat(9)} const b = "x";\n`,
    );
    expect(stripped).toHaveLength(text.length);
  });

  it("keeps strings whole, including ones that hold comment markers", () => {
    const text = "const url = \"https://example.com\"; const glob = 'a/*b'; const t = `//`;\n";
    expect(stripComments(text, "ts")).toBe(text);
  });

  it("does not let an apostrophe in JSX text swallow the rest of the file", () => {
    const text = "<p>Don't</p>; // gone\nconst c = 1;\n";
    expect(stripComments(text, "ts")).toBe(`<p>Don't</p>; ${" ".repeat(7)}\nconst c = 1;\n`);
  });

  it("blanks an unclosed block comment to the end", () => {
    expect(stripComments("a /* b\nc", "ts")).toBe("a     \n ");
  });
});

describe("stripComments in CSS", () => {
  it("blanks block comments and keeps // because CSS has no line comments", () => {
    const text = 'a { margin: 0; /* 12px */ background: url("//cdn/x.png"); }\n';
    expect(stripComments(text, "css")).toBe(
      "a { margin: 0; " + " ".repeat(10) + ' background: url("//cdn/x.png"); }\n',
    );
  });
});
