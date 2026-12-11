@AGENTS.md

# Claude Code notes

- Skills load from `.claude/skills`, a symlink to `.agents/skills`. On Windows
  the symlink needs `core.symlinks` set before checkout.
- Plan mode does not replace the plan file: a Planned change still gets one in
  `docs/plans/`.
- `.claude/settings.json` denies reading secret env files, force pushes and
  `git reset --hard`. The deny list is a guard, not a security boundary: other
  command forms get past it, so the rules in AGENTS.md apply either way.
