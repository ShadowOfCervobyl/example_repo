import { Layers, ThumbsDown, ThumbsUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * Every icon the app may use, by name. This folder is the only importer of `lucide-react`:
 * add an icon here, then render it with `Icon` (design/components.md, Icons).
 */
export const ICON_REGISTRY = {
  layers: Layers,
  "thumbs-down": ThumbsDown,
  "thumbs-up": ThumbsUp,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICON_REGISTRY;
