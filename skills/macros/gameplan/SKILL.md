---
name: gameplan
description: "Use with agreed requirements for a multi-step change before implementation."
---

# Gameplan

Follow the active combo's planning trigger. For a small change a short plan in chat can cover the target, before check, edit and verification. Reuse an approved plan after checking that it still covers the scope.

Read the design and check its assumptions against the actual project. Map each affected interface to a file and owner. Flag a material contradiction before planning around it. For read-only requests, present the plan in chat. When a durable plan is requested or appropriate, save it in the target project's chosen location, defaulting to `docs/skillshot/plans/YYYY-MM-DD-topic.md`.

For larger changes, start with the goal, architecture, affected repositories and commands for a clean baseline. Break the work into independently verifiable outcomes, ordered by dependency. Cover the following for each task.

- Exact files to create, edit and test, interface signatures, data examples and required compatibility.
- Checkboxes for the baseline, change, rerun and cleanup. Specify the expected failure for a behavior change or the passing checks to preserve for a refactor. Include concrete snippets where a choice would otherwise be ambiguous.
- Acceptance evidence, any commit boundary and what the next task can assume.

Walk each requirement through the plan. Remove speculative features and resolve missing steps. Identify the final integration and regression checks. Return the plan and any open decisions to the caller. Stop before workspace setup, delegation or implementation.
