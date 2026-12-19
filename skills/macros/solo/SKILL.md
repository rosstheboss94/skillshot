---
name: solo
description: "Use to implement scoped, approved work directly in the selected checkout, including tasks that share state."
---

# Solo

Work directly in the agreed checkout. Check the task, relevant instructions, current diff and prerequisites. Preserve unrelated edits. Reuse completed work after confirming that its evidence still applies.

Implement one ready task at a time in dependency order. Start behavior changes with [Proving Grounds](../proving-grounds/SKILL.md). Check the resulting diff and run the task's acceptance checks before continuing.

When blocked, record what failed and continue independent work. Return changed files, task-level results and remaining issues to the caller. Leave delegation, whole-branch review and branch integration to the enclosing workflow.
