import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Icon } from "./Icon";

afterEach(cleanup);

describe("Icon", () => {
  it("hides a decorative icon from screen readers", () => {
    const { container } = render(<Icon name="thumbs-up" />);

    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("names an icon that stands alone", () => {
    render(<Icon name="layers" label="Project parts" />);

    expect(screen.getByRole("img", { name: "Project parts" })).toBeDefined();
  });

  it("sizes the icon with a spacing class and keeps the caller's classes", () => {
    const { container } = render(
      <Icon name="thumbs-down" size="lg" className="text-brand-default" />,
    );

    const classes = container.querySelector("svg")?.getAttribute("class") ?? "";
    expect(classes.split(" ")).toEqual(expect.arrayContaining(["size-6", "text-brand-default"]));
  });

  it("draws in the current text colour", () => {
    const { container } = render(<Icon name="layers" />);

    expect(container.querySelector("svg")?.getAttribute("stroke")).toBe("currentColor");
  });
});
