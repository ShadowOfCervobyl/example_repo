import type { ComponentPropsWithRef } from "react";

type ButtonVariant = "primary" | "secondary";

interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
}

/** At least 48 px tall (design/accessibility.md, Touch and pointer); colour changes run fast. */
const BASE_CLASSES =
  "inline-flex min-h-12 items-center justify-center gap-component-xs rounded-md border px-component-md text-base leading-normal font-medium motion-safe:transition-colors motion-safe:duration-(--duration-fast) disabled:cursor-not-allowed disabled:border-border-default disabled:bg-background-muted disabled:text-foreground-subtle";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-brand-default bg-brand-default text-foreground-inverse hover:border-brand-hover hover:bg-brand-hover active:bg-brand-hover",
  secondary:
    "border-border-default bg-background-default text-foreground-default hover:bg-background-subtle active:bg-background-muted aria-pressed:border-brand-default aria-pressed:bg-brand-subtle aria-pressed:text-brand-text",
};

/** A native button on the tokens; the caller passes its text from src/content/strings.ts. */
export function Button({
  variant = "secondary",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[BASE_CLASSES, VARIANT_CLASSES[variant], className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}
