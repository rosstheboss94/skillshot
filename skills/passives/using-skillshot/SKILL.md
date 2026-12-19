---
name: using-skillshot
description: "Use throughout a Skillshot session to route tasks, handle help and resolve explicit commands."
---

# Using Skillshot

At startup, read each passive in the [skill catalog](references/catalog.md) once and keep it active throughout the session. Apply [Quickshot](../quickshot/SKILL.md) silently across all workflows. For an explicit request for depth, use [PhD](../../abilities/phd/SKILL.md) for that explanation, then resume Quickshot.

Consult the catalog when the task changes. Read the selected instructions. Briefly announce the engineering workflow. Assigned workers follow their brief without restarting the whole workflow.

- **Help** — For `skillshot help` or bare `skillshot`, give the best match and an example, or list the loadout by category. Wait for a task.
- **Macros** — Select by intent. Start new behavior with [brainstorming](../../macros/brainstorming/SKILL.md), unexpected behavior with [debugging](../../macros/systematic-debugging/SKILL.md), and an approved design with [planning](../../macros/writing-plans/SKILL.md). Answer direct questions within their scope.
- **Abilities** — Use only when the user invokes one or explicitly asks for its function. Complexity alone never triggers an ability.
- **Combos** — In a Skillshot workspace, read `combos/INDEX.md` at the root to find workflows combining several skills. Stop at the requested outcome.

For `skillshot <name> <task>`, match a skill ID, short command or combo. Pass along the task and relevant context. For unknown names, offer the closest entries and leave the workspace alone.

Follow workspace guidance to identify the target before project work. Honor explicit instructions, repository rules and host permissions. A skill or combo cannot authorize delegation, external writes, destructive actions or access to other projects. If a skill is missing, state the gap and use an available alternative within scope. Before claiming success use [verification](../../macros/verification-before-completion/SKILL.md).
