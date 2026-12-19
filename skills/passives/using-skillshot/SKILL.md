---
name: using-skillshot
description: "Use throughout a Skillshot session to route tasks, handle help and resolve explicit commands."
---

# Using Skillshot

At startup, read each passive in the [skill catalog](references/catalog.md) once and keep it active throughout the session. Apply [Quickshot](../quickshot/SKILL.md) silently across all workflows. For an explicit request for depth, use [PhD](../../abilities/phd/SKILL.md) for that explanation, then resume Quickshot.

Consult the catalog when the task changes. Apply [Attunement](../attunement/SKILL.md) before selecting project skills or acting in a checkout. For `skillshot attune <project>` alone, report the active instructions and available local skills without invoking them. Read the selected instructions. Briefly announce the engineering workflow. Assigned workers follow their brief within the selected scope.

- **Help** — For `skillshot help` or bare `skillshot`, give the best match and an example, or list the loadout by category including available combos. Wait for a task.
- **Macros** — Choose a single task by intent. Use [Scout](../../macros/scout/SKILL.md) for exploration, [Hunt](../../macros/hunt/SKILL.md) for diagnosis and [Gameplan](../../macros/gameplan/SKILL.md) for planning. Return the requested result without starting a broader workflow.
- **Abilities** — Use only when the user invokes one or explicitly asks for its function. Complexity alone never triggers an ability.
- **Combos** — For a multi-step outcome, match the request to `combos/INDEX.md` at the workspace root and read the selected workflow. For example, finding a cause uses Hunt, while fixing the defect uses `bug-fix`. Resume the combo after each macro. Respect read-only, design-only and plan-only limits. If standalone skills lack the index, use the available skills within scope.

For `skillshot <name> <task>`, match a skill ID, short command or combo. Pass along the task and relevant context. For unknown names, offer the closest entries and leave the workspace alone. Before authorized delegation follow [role selection](references/delegation.md).

Honor explicit instructions, repository rules and host permissions. A skill or combo cannot authorize delegation, external writes, destructive actions or access to other projects. If a skill is missing, state the gap and use an available alternative within scope. Before claiming success use [Checkpoint](../../macros/checkpoint/SKILL.md).
