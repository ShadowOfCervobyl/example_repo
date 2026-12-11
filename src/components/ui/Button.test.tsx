import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "./Button";

afterEach(cleanup);

describe("Button", () => {
  it("renders a native button that does not submit forms by default", () => {
    render(<Button>Save changes</Button>);

    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button.getAttribute("type")).toBe("button");
  });

  it("calls the click handler", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Save changes</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("does not act while disabled", () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Save changes
      </Button>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it("maps the variant to its token classes and keeps the caller's classes", () => {
    render(
      <Button variant="primary" className="w-full">
        Send invoice
      </Button>,
    );

    const classes = screen.getByRole("button").className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(["bg-brand-default", "w-full"]));
  });

  it("passes the ref and native props to the button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} type="submit" aria-pressed>
        Send invoice
      </Button>,
    );

    expect(ref.current).toBe(screen.getByRole("button", { pressed: true }));
    expect(ref.current?.type).toBe("submit");
  });
});
