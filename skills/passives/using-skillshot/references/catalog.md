# Skillshot skill catalog

Use a skill ID or type `skillshot <command> <task>` in chat. Use `skillshot help` to see the loadout.

## Passives

Always active. Quickshot sets the default style.

| Command | Skill | When to use it |
|---|---|---|
| `loadout` | [using-skillshot](../../../passives/using-skillshot/SKILL.md) | Route requests and show the loadout. |
| `quickshot` | [quickshot](../../../passives/quickshot/SKILL.md) | By default for concise updates, questions and answers, or to simplify a reply. |

## Macros

The agent selects these when the task matches. You can also call one directly.

| Command | Skill | When to use it |
|---|---|---|
| `brainstorm` | [brainstorming](../../../macros/brainstorming/SKILL.md) | At the start of new features, behavior changes and creative design work. |
| `plan` | [writing-plans](../../../macros/writing-plans/SKILL.md) | With agreed requirements for a multi-step change before implementation. |
| `worktree` | [using-git-worktrees](../../../macros/using-git-worktrees/SKILL.md) | Before executing a plan or when work needs an isolated branch and checkout. |
| `execute` | [executing-plans](../../../macros/executing-plans/SKILL.md) | To implement an approved plan inline, including when workers are unavailable or the tasks share state. |
| `squad` | [subagent-driven-development](../../../macros/subagent-driven-development/SKILL.md) | To execute an approved plan with independently reviewable tasks and authorized workers. |
| `parallel` | [dispatching-parallel-agents](../../../macros/dispatching-parallel-agents/SKILL.md) | For two or more independent investigations or tasks that can proceed without shared mutable state. |
| `tdd` | [test-driven-development](../../../macros/test-driven-development/SKILL.md) | Before changing production behavior, implementing features or correcting defects. |
| `debug` | [systematic-debugging](../../../macros/systematic-debugging/SKILL.md) | For bugs, unexpected results, build errors or failing tests before recommending a fix. |
| `verify` | [verification-before-completion](../../../macros/verification-before-completion/SKILL.md) | Before reporting a result as complete, fixed, passing or ready for integration. |
| `review` | [requesting-code-review](../../../macros/requesting-code-review/SKILL.md) | At a task boundary, after a substantial implementation or before integrating a branch. |
| `feedback` | [receiving-code-review](../../../macros/receiving-code-review/SKILL.md) | When deciding how to handle review comments or requested revisions. |
| `finish` | [finishing-a-development-branch](../../../macros/finishing-a-development-branch/SKILL.md) | When implementation is complete and the user needs to keep, integrate or discard the work. |

## Abilities

Use these on explicit request.

| Command | Skill | When to use it |
|---|---|---|
| `phd` | [phd](../../../abilities/phd/SKILL.md) | On request for a detailed explanation of the last answer or a named topic. |
| `levelup` | [levelup](../../../abilities/levelup/SKILL.md) | Create, revise or test a reusable skill or combo. |
| `diagnose` | [diagnose](../../../abilities/diagnose/SKILL.md) | Investigate a Skillshot session that missed a skill, repeated work or ignored a plan. |
