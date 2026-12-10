---
name: levelup
description: "Use for 'skillshot levelup', requests to create a custom ability, or when Skillshot recommends a new reusable ability for the current project."
---

# Level up

Identify the trusted project root, recurring outcome, trigger, and evidence of completion. Check the [built-in index](../skillshot-mode/references/abilities/INDEX.md) and [custom ability inventory](../skillshot-mode/references/custom-abilities.md) for a suitable workflow before creating another.

Use the [feature ability](../skillshot-mode/references/abilities/feature.md) as the format example. Write a title and objective, then **Preconditions**, **Steps**, **Recovery and boundaries**, and **Completion**. Use the existing `Step | Role | Needs | Action` table with unique step IDs, Skillshot roles, and dependencies on earlier steps. Link relevant installed skills where useful. Include observable verification and state which actions need their own authorization. Use project-relative paths in actions and omit secrets and transient workspace details.

Save the Markdown draft with the documented `save` command and use `list` to confirm discovery. Choose a short lowercase hyphenated ID. Return the saved path, when to use the workflow, and `skillshot <id>`. Creation approves the ability file only. Running it is a separate request.
