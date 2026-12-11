import type { ComponentPropsWithRef } from "react";

import { ICON_REGISTRY } from "./icon-registry";
import type { IconName } from "./icon-registry";

type IconSize = "sm" | "md" | "lg";

/** 16, 20 and 24 px: the icon sizes in design/components.md (Icons). */
const SIZE_CLASSES: Record<IconSize, string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
};

interface IconProps extends Omit<ComponentPropsWithRef<"svg">, "children"> {
  name: IconName;
  size?: IconSize;
  /** The accessible name of an icon that stands alone; leave it out next to a visible label. */
  label?: string;
}

/** Renders an icon from the registry in `currentColor`, hidden from screen readers unless labelled. */
export function Icon({ name, size = "md", label, className, ...props }: IconProps) {
  const Glyph = ICON_REGISTRY[name];
  const accessibility: ComponentPropsWithRef<"svg"> =
    label === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": label };

  return (
    <Glyph
      className={[SIZE_CLASSES[size], "shrink-0", className].filter(Boolean).join(" ")}
      {...accessibility}
      {...props}
    />
  );
}
