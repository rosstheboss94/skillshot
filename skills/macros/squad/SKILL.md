---
name: squad
description: "Use to coordinate authorized agents implementing independently reviewable tasks in an approved plan."
---

# Squad

Confirm delegation authority, task dependencies and ownership. Follow [role selection](../../passives/using-skillshot/references/delegation.md) for each assignment. If workers are unavailable, use [Solo](../solo/SKILL.md) within the existing scope unless the user requires independent workers. Report the fallback.

1. Give each worker one ready task, relevant design context, checkout, base revision, owned files, limits and acceptance checks. Require test-first changes where applicable and a self-review. Keep unrelated conversation private.
2. Serialize work on shared state. Use [Splitpush](../splitpush/SKILL.md) for disjoint tasks. On interruption, inspect worker status and actual writes before retrying.
3. Check each diff against its requirements, then code quality and test evidence. Request focused corrections for gaps and recheck the result. Resolve overlaps before accepting dependent tasks.
4. Account for every worker and reconcile the combined changes. Return completed tasks, evidence, blockers and integration risks to the caller. Leave whole-branch review and integration decisions to the enclosing workflow.
