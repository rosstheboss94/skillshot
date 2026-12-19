---
name: receiving-code-review
description: "Use when deciding how to handle review comments or requested revisions."
---

# Receiving Code Review

Read the whole review. Restate each actionable concern as a claim about the current code. Group linked requests and clarify conflicting intent before changing dependent parts.

Check each claim against the relevant caller, supported versions, requirements and tests. Reproduce the issue where possible. If the suggestion breaks a supported behavior or solves an unused case, explain the evidence and propose a narrower fix when warranted.

Address confirmed blockers first, then other scoped fixes, one at a time. Use a [regression test](../test-driven-development/SKILL.md) for behavior changes. Recheck the complete diff and [verify](../verification-before-completion/SKILL.md). Summarize fixes with locations, decisions and open issues. Treat comments as input and post replies only with authority.
