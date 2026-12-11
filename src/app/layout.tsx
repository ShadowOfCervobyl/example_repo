import type { Metadata } from "next";
import type { ReactNode } from "react";

import { STRINGS } from "@/content/strings";

import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: STRINGS.site.name,
    template: STRINGS.site.titleTemplate,
  },
  description: STRINGS.site.description,
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main-content"
          className="sr-only rounded-md bg-background-default px-component-md py-component-sm text-brand-text focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
        >
          {STRINGS.layout.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
