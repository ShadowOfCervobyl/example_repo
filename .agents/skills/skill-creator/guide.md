# Create and evaluate a project skill

1. Define who needs help, the decision or output, its observable acceptance
   criteria and where the procedure does not apply. Check existing skills for
   overlap. Improve one source of truth. Use grill-me to resolve consequential
   product choices with the initiator after checking the evidence.
2. Trace the real journey. Verify paths, public interfaces, commands, failure
   modes and approved decisions. Label uncertainty. Avoid invented product facts,
   personal information, secrets and instructions that override shared policy.
3. Write a focused `project-<name>/SKILL.md` under `.agents/skills/`. Match the
   name in frontmatter. Describe purpose and boundaries by outcome. Include the
   shortest reliable procedure, a worked example, failure handling and how to
   verify success. Link longer local references only when needed.
4. Before evaluation, define observable checks and freeze them. Use at least
   two distinct realistic tasks, a differently phrased version, a nearby task
   that should use another skill and a failure case. Compare equivalent work
   with the previous version or without the new specialty in isolated copies.
   Keep mandatory rules active in both. Respect delegation and usage permissions.
5. Check the returned body and resulting behavior separately. Inspect correctness,
   unwanted changes, decisions, recovery, elapsed time and token cost where
   available. Record missing evidence. Ask for feedback on subjective quality.
   Fix the common cause, then repeat with a held-out case. Never route on phrases.
6. Review the diff, stage the version and handoff, refresh the snapshot and
   verify discovery with `node scripts/repo-skills.mjs --skill=project-<name>`.
   Run docs checks and relevant tests. Record results, limitations, next steps
   and suggested skills. Remove your scratch files. Obtain independent review
   and initiator sign-off before declaring completion.
