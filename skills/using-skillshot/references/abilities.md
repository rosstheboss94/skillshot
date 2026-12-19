# Skillshot skill catalog

Use a skill ID directly or type `skillshot <command>` with your task. The agent can also select skills from ordinary requests.

| Command | Skill | When to use it |
|---|---|---|
| `loadout` | [using-skillshot](../../using-skillshot/SKILL.md) | At session start, when the task changes, or for Skillshot help and explicit ability requests. |
| `brainstorm` | [brainstorming](../../brainstorming/SKILL.md) | At the start of new features, behavior changes and creative design work. |
| `plan` | [writing-plans](../../writing-plans/SKILL.md) | With agreed requirements for a multi-step change before implementation. |
| `worktree` | [using-git-worktrees](../../using-git-worktrees/SKILL.md) | Before executing a plan or when work needs an isolated branch and checkout. |
| `execute` | [executing-plans](../../executing-plans/SKILL.md) | To implement an approved plan inline, including when workers are unavailable or the tasks share state. |
| `squad` | [subagent-driven-development](../../subagent-driven-development/SKILL.md) | To execute an approved plan with independently reviewable tasks and authorized workers. |
| `parallel` | [dispatching-parallel-agents](../../dispatching-parallel-agents/SKILL.md) | For two or more independent investigations or tasks that can proceed without shared mutable state. |
| `tdd` | [test-driven-development](../../test-driven-development/SKILL.md) | Before changing production behavior, implementing features or correcting defects. |
| `debug` | [systematic-debugging](../../systematic-debugging/SKILL.md) | For bugs, unexpected results, build errors or failing tests before recommending a fix. |
| `verify` | [verification-before-completion](../../verification-before-completion/SKILL.md) | Before reporting a result as complete, fixed, passing or ready for integration. |
| `review` | [requesting-code-review](../../requesting-code-review/SKILL.md) | At a task boundary, after a substantial implementation or before integrating a branch. |
| `feedback` | [receiving-code-review](../../receiving-code-review/SKILL.md) | When deciding how to handle review comments or requested revisions. |
| `finish` | [finishing-a-development-branch](../../finishing-a-development-branch/SKILL.md) | When implementation is complete and the user needs to keep, integrate or discard the work. |
| `levelup` | [writing-skills](../../writing-skills/SKILL.md) | When adding, revising or testing a reusable skill or ability. |
| `diagnose` | [diagnosing-skillshot](../../diagnosing-skillshot/SKILL.md) | To investigate a Skillshot session that missed an ability, repeated work, ignored a plan or produced an unexpected result. |
