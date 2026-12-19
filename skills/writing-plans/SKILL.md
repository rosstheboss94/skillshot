---
name: writing-plans
description: "Use with agreed requirements for a multi-step change before implementation."
---

# Writing Plans

Read the design and check its assumptions against the actual project. Map each affected interface to a file and owner. Flag a material contradiction before planning around it. Put a durable plan in the target project's chosen location, defaulting to `docs/skillshot/plans/YYYY-MM-DD-topic.md`.

Start with the goal, architecture, affected repositories and commands for a clean baseline. Break the work into independently verifiable outcomes, ordered by dependency. For each task include:

- Exact files to create, edit and test, interface signatures, data examples and required compatibility.
- Checkboxes for the failing test, command and expected failure, minimal change, passing rerun and cleanup. Include concrete snippets where a choice would otherwise be ambiguous.
- Acceptance evidence, any commit boundary and what the next task can assume.

Walk each requirement through the plan. Remove speculative features and resolve missing steps. Identify the final integration and regression checks. For a plan-only request, hand back the plan.

At execution, honor the user's choice. Offer [delegated execution](../subagent-driven-development/SKILL.md) for independent tasks with review, or [inline execution](../executing-plans/SKILL.md) for coupled work or limited hosts. Begin an approved plan with [workspace isolation](../using-git-worktrees/SKILL.md).
