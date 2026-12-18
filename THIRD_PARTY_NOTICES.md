# Third-party notices

The skills below come from other projects. Each skill folder in
`.agents/skills/` keeps the upstream licence file. The git log lists every
change made here.

| Skill             | Source                                                                                                                                                                          | Commit                                     | Licence    | Copyright           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------- | ------------------- |
| `ponytail`        | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail/tree/14f133a35df6c6e629faaec19135c0aa79d05665/skills/ponytail) `skills/ponytail`                           | `14f133a35df6c6e629faaec19135c0aa79d05665` | MIT        | 2026 DietrichGebert |
| `tdd`             | [mattpocock/skills](https://github.com/mattpocock/skills/tree/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering/tdd) `skills/engineering/tdd`                         | `26fa27ad68141638ee4bc87a99b37dbca79a13da` | MIT        | 2026 Matt Pocock    |
| `grilling`        | [mattpocock/skills](https://github.com/mattpocock/skills/tree/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/productivity/grilling) `skills/productivity/grilling`             | `26fa27ad68141638ee4bc87a99b37dbca79a13da` | MIT        | 2026 Matt Pocock    |
| `diagnosing-bugs` | [mattpocock/skills](https://github.com/mattpocock/skills/tree/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering/diagnosing-bugs) `skills/engineering/diagnosing-bugs` | `26fa27ad68141638ee4bc87a99b37dbca79a13da` | MIT        | 2026 Matt Pocock    |
| `codebase-design` | [mattpocock/skills](https://github.com/mattpocock/skills/tree/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering/codebase-design) `skills/engineering/codebase-design` | `26fa27ad68141638ee4bc87a99b37dbca79a13da` | MIT        | 2026 Matt Pocock    |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) `skills/frontend-design`                         | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | see `LICENSE.txt`   |

Modified here, so that their paths, skill names, frontmatter and rules fit this
repository: `ponytail`, `tdd`, `diagnosing-bugs` and `codebase-design`;
`.agents/skills/README.md` lists each change. `frontend-design` retains its
pinned text. Grilling now limits delegation and avoids leading questions. The
table records the original imports. The current review pins for Matt Pocock
(including grill-me and handoff) and Ponytail are
[61703f8](https://github.com/mattpocock/skills/tree/61703f8f71d668e40369940cc95e0d758d02e67b)
and
[c018488](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67).
Local adaptations preserve repo-specific workflows. Skill Creator is adapted
from
[Anthropic](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator)
under Apache-2.0. Its local entry and evaluation procedure are modified. The
Karpathy-inspired scope check is independently written. No Multica files were
copied.

Apache-2.0 section 4(b): any `frontend-design` file changed here must say that
it was changed.

Except for the adaptations above, `orwell-writing` and every other skill in
`.agents/skills/` belong to this template and fall under its `LICENSE`.
