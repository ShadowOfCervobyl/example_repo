---
name: project-design
description: Use current brand decisions and the actual component catalog.
---

# Project design

Confirm the target from the request, approved scope and affected screen. The web and Apple samples in `docs/platforms.md` do not select a product platform. If evidence conflicts, pause implementation and resolve it. If the surface is unknown, give the shared behavior first and ask which target applies before prescribing an API.

For example, after text enlargement every action must remain visible and reachable. On web, check zoom, reflow and keyboard focus. For an Apple target, test larger type and VoiceOver. Verify only the affected surfaces unless a shared change crosses them.

Read product/brand.md, design/components.md and design/ux-guidelines.md. The starter has no approved product identity. Do not treat demo styling as a brand decision. Use the existing button, icon registry, page frame, introduction and steps pattern. Check the current generated theme against `tech/decisions/adr-002-styling-approach.md`.

Once direction is approved record typography roles, density, composition, motion, platform differences and examples here. Link the accepted flows and visual fixtures. Change this skill with changes to identity, shared patterns or supported surfaces.

The native StatusPanel consumes generated Theme bindings. Match its spacing and action color to the same semantic roles used on web. For shared token changes, verify every consuming target.
