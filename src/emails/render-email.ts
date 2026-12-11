import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Renders an email template to the HTML document an email provider sends. */
export function renderEmail(email: ReactElement): string {
  return `<!DOCTYPE html>${renderToStaticMarkup(email)}`;
}
