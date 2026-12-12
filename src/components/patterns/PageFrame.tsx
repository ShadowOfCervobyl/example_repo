import type { ReactNode } from "react";
export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <main
      id="main-content"
      className="mx-auto flex max-w-prose flex-col gap-layout-sm px-component-lg py-layout-md"
    >
      {children}
    </main>
  );
}
