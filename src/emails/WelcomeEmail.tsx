import type { CSSProperties } from "react";

import { STRINGS } from "@/content/strings";
import { tokens } from "@/styles/tokens";

const { color, space } = tokens.semantic;
const { fontSize, fontWeight, lineHeight, radius } = tokens.primitive;
const COPY = STRINGS.emails.welcome;

/**
 * Email clients ignore CSS variables and class names, so every style is inline, from tokens.ts.
 * No font family: there is no fontFamily token yet, so the client's default font applies.
 */
const STYLES = {
  body: {
    margin: 0,
    padding: space.layout.sm,
    backgroundColor: color.background.subtle,
    color: color.foreground.default,
  },
  card: {
    padding: space.component.xl,
    borderRadius: radius.lg,
    backgroundColor: color.background.default,
  },
  heading: {
    margin: `0 0 ${space.component.md}`,
    fontSize: fontSize["2xl"],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.tight,
  },
  text: {
    margin: `0 0 ${space.component.lg}`,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
  },
  action: {
    display: "inline-block",
    padding: `${space.component.sm} ${space.component.lg}`,
    borderRadius: radius.md,
    backgroundColor: color.brand.default,
    color: color.foreground.inverse,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    textDecoration: "none",
  },
  footer: {
    margin: `${space.component.lg} 0 0`,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: color.foreground.muted,
  },
} satisfies Record<string, CSSProperties>;

interface WelcomeEmailProps {
  recipientName: string;
  appUrl: string;
}

/** The email a new account gets; render it with `renderEmail`. */
export function WelcomeEmail({ recipientName, appUrl }: WelcomeEmailProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{COPY.subject}</title>
      </head>
      <body style={STYLES.body}>
        <div style={STYLES.card}>
          <h1 style={STYLES.heading}>{COPY.heading}</h1>
          <p style={STYLES.text}>{COPY.greeting(recipientName)}</p>
          <p style={STYLES.text}>{COPY.body}</p>
          <a href={appUrl} style={STYLES.action}>
            {COPY.action}
          </a>
          <p style={STYLES.footer}>{COPY.footer}</p>
        </div>
      </body>
    </html>
  );
}
