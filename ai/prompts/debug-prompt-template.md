# Debug Prompt Template

> Copy this template when asking AI to help debug a bug, unexpected behavior, or
> test failure.

---

## Bug Report

**Context:**

```xml
<context>
  <project>Next.js 15 App Router, TypeScript strict, Drizzle ORM, Auth.js</project>
  <what_i_expected>[What you expected to happen]</what_i_expected>
  <what_actually_happened>[What actually happens — exact error message or behavior]</what_actually_happened>
  <when_it_happens>[Steps to reproduce]</when_it_happens>
</context>
```

## Error Information

```xml
<error>
  <message>[Full error message — paste verbatim, not paraphrased]</message>
  <stack_trace>
    [Full stack trace]
  </stack_trace>
  <environment>
    <os>[macOS / Linux / etc.]</os>
    <node>[node -v output]</node>
    <next>[next version from package.json]</next>
  </environment>
</error>
```

## Relevant Code

```xml
<code>
  <file path="src/path/to/file.tsx">
    [Paste the relevant code section — not the entire file]
  </file>
  <file path="src/path/to/related.ts">
    [Additional context file if needed]
  </file>
</code>
```

## What I've Already Tried

```xml
<tried>
  - [Thing 1 I tried and the result]
  - [Thing 2 I tried and the result]
</tried>
```

## Request

```
Please:
1. Identify the root cause of this bug
2. Explain why it's happening
3. Provide the minimal fix (prefer targeted changes over rewrites)
4. Note if this reveals any broader pattern issues I should address

Check: does the fix:
- Pass TypeScript strict mode?
- Follow conventions in CLAUDE.md?
- Handle error edge cases?
```
