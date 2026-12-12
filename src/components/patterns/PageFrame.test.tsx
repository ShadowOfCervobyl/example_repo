import { render, screen } from "@testing-library/react";
import { it, expect } from "vitest";
import { PageFrame } from "./PageFrame";
import { Introduction } from "./Introduction";
import { Steps } from "./Steps";
it("preserves landmarks, heading order and ordered steps", () => {
  render(
    <PageFrame>
      <Introduction title="Title" intro="Intro" />
      <Steps title="Next" items={["One", "Two"]} />
    </PageFrame>,
  );
  expect(screen.getByRole("main").id).toBe("main-content");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Title");
  expect(screen.getByRole("region", { name: "Next" }).querySelectorAll("li")).toHaveLength(2);
});
