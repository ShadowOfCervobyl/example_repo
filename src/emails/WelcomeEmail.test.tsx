// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { STRINGS } from "@/content/strings";
import { tokens } from "@/styles/tokens";

import { renderEmail } from "./render-email";
import { WelcomeEmail } from "./WelcomeEmail";

const SOURCE = readFileSync(fileURLToPath(new URL("./WelcomeEmail.tsx", import.meta.url)), "utf8");

function renderWelcome() {
  return renderEmail(<WelcomeEmail recipientName="Ada" appUrl="https://app.example.com" />);
}

describe("WelcomeEmail", () => {
  it("renders a whole HTML document with the copy from strings.ts", () => {
    const html = renderWelcome();

    expect(html.startsWith('<!DOCTYPE html><html lang="en">')).toBe(true);
    expect(html).toContain(STRINGS.emails.welcome.heading);
    expect(html).toContain(STRINGS.emails.welcome.greeting("Ada"));
    expect(html).toContain('href="https://app.example.com"');
  });

  it("styles inline with values from tokens.ts", () => {
    const html = renderWelcome();

    expect(html).toContain(`background-color:${tokens.semantic.color.brand.default}`);
    expect(html).toContain(`color:${tokens.semantic.color.foreground.inverse}`);
    expect(html).toContain(`padding:${tokens.semantic.space.component.xl}`);
    expect(html).toContain(`font-size:${tokens.primitive.fontSize["2xl"]}`);
  });

  it("holds no raw colour or px value in its source", () => {
    expect(SOURCE).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(SOURCE).not.toMatch(/\b(?:rgba?|hsla?|oklch)\(/);
    expect(SOURCE).not.toMatch(/\d(?:\.\d+)?px\b/);
  });
});
