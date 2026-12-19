---
name: executing-plans
description: "Use to implement an approved plan inline, including when workers are unavailable or the tasks share state."
---

# Executing Plans

Read the complete plan and design. Resolve gaps against source and tests. Confirm [workspace isolation](../using-git-worktrees/SKILL.md) for each target. Record the base revision and track task status, decisions and evidence in the plan or session.

For each ready task, check the current state against its prerequisites. On resume, compare completed items with the diff and rerun stale checks. Apply [test-driven development](../test-driven-development/SKILL.md), run the specified checks and record the observed outcome. Keep authorized commits focused. Continue until all requested tasks are complete.

Use [systematic debugging](../systematic-debugging/SKILL.md) for unexpected failures. Pause dependent work for a missing decision or unsatisfied prerequisite and continue independent tasks. Record deviations and their impact.

Run the integrated checks, obtain [whole-change review](../requesting-code-review/SKILL.md), address findings and use [verification](../verification-before-completion/SKILL.md). Hand off to [branch completion](../finishing-a-development-branch/SKILL.md) when integration is in scope.
