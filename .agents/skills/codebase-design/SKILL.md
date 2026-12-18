---
name: codebase-design
description: Choose module boundaries and public interfaces.
---

# Codebase Design

Hide volatile details behind a small public interface. Keep related behavior and data ownership together. Compare alternatives in an ADR. Define failure, rollback and compatibility. Test contracts at public seams, forbid deep imports and cycles, and update the module map and project skills.

Before implementation, review or detailed advice, read [guide.md](guide.md) in full.

Compare two interface sketches against the same caller and change request. Reject a deeper module if it obscures the contract.
