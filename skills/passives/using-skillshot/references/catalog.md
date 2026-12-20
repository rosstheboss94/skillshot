# Skillshot skill catalog

Use a skill ID or type `skillshot <command> <task>` in chat. Use `skillshot help` to see the loadout.

Each macro handles one task. For a complete workflow, see `combos/INDEX.md` in the workspace root. It lists `feature`, `bug-fix`, `refactor`, `audit` and `onboard`.

## Passives

Always active. Quickshot sets the default style.

| Command | Skill | When to use it |
|---|---|---|
| `loadout` | [using-skillshot](../../../passives/using-skillshot/SKILL.md) | Route requests and show the loadout. |
| `attune` | [attunement](../../../passives/attunement/SKILL.md) | Resolve project instructions and local skills when entering or switching targets. |
| `quickshot` | [quickshot](../../../passives/quickshot/SKILL.md) | By default for concise updates, questions and answers, or to simplify a reply. |

## Macros

The agent selects these when the task matches. To call a macro directly, type `skillshot <folder-name> <task>`. For example, `skillshot hunt find the cause of the checkout failure`.

| Command | Skill | When to use it |
|---|---|---|
| `scout` | [scout](../../../macros/scout/SKILL.md) | Explore existing code, compare options or clarify a design. |
| `gameplan` | [gameplan](../../../macros/gameplan/SKILL.md) | Turn agreed requirements into a step-by-step implementation plan. |
| `sandbox` | [sandbox](../../../macros/sandbox/SKILL.md) | Check the workspace and isolate work when needed. |
| `solo` | [solo](../../../macros/solo/SKILL.md) | Implement an approved plan directly, one task at a time. |
| `squad` | [squad](../../../macros/squad/SKILL.md) | Coordinate authorized agents and check their individual tasks. |
| `splitpush` | [splitpush](../../../macros/splitpush/SKILL.md) | Run independent tasks or investigations in parallel with authorized agents. |
| `proving-grounds` | [proving-grounds](../../../macros/proving-grounds/SKILL.md) | Test new behavior first or capture existing behavior before a refactor. |
| `hunt` | [hunt](../../../macros/hunt/SKILL.md) | Reproduce a bug and report its cause without editing code. |
| `checkpoint` | [checkpoint](../../../macros/checkpoint/SKILL.md) | Verify the result before reporting success. |
| `replay` | [replay](../../../macros/replay/SKILL.md) | Review code against requirements and check for regressions. |
| `debrief` | [debrief](../../../macros/debrief/SKILL.md) | Evaluate review feedback and decide which revisions to make. |
| `endgame` | [endgame](../../../macros/endgame/SKILL.md) | Finish a development branch by keeping, integrating or discarding the work as requested. |

## Abilities

Use these on explicit request.

| Command | Skill | When to use it |
|---|---|---|
| `phd` | [phd](../../../abilities/phd/SKILL.md) | On request for a detailed explanation of the last answer or a named topic. |
| `levelup` | [levelup](../../../abilities/levelup/SKILL.md) | Create, revise or test a reusable skill or combo. |
| `diagnose` | [diagnose](../../../abilities/diagnose/SKILL.md) | Investigate a Skillshot session that missed a skill, repeated work or ignored a plan. |
