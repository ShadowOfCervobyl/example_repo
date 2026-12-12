# Plan: Harden agent entry and closeout

- Status: approved by the prompt initiator on 2026-12-13
- For: Follow-up to fifty local trials

## Context

The resolver missed retry investigations, loaded tests for lookups and let
sessions continue with incomplete instructions.

## Decisions

Keep all mandatory bodies. Return diagnostics on missing skills. Avoid writing
session files. Separate read-only checks from acceptance of code changes.

## Files

| File                    | Change | Purpose                                |
| ----------------------- | ------ | -------------------------------------- |
| scripts/repo-skills.mjs | modify | Validate startup and route by intent   |
| scripts/entry.test.mjs  | create | Exercise entry, exit and failure cases |
| AGENTS.md and docs      | modify | Explain entry, fallback and evidence   |

## Tasks

1. Reproduce missing skill acceptance. Reject incomplete contracts.
2. Reproduce retry and lookup routing errors. Test mixed prompts and explicit
   choices.
3. Detect workspace changes between startup and close. Verify with disposable
   files.
4. Repeat fifty fresh sessions and repair observed gaps.

## Acceptance criteria

- AC-1: All thirteen omissions fail without modifying the snapshot.
- AC-2: Route retry investigation and avoid TDD for a simple lookup.
- AC-3: Preserve other work and expose changed status.
- AC-4: Record actual trial outcomes and remaining limits.

## Security

Treat text as data. Never print file contents from untracked work.

## Progress

Implementation and validation in progress.
