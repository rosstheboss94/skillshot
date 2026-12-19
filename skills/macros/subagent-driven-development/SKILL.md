---
name: subagent-driven-development
description: "Use to execute an approved plan with independently reviewable tasks and authorized workers."
---

# Subagent Driven Development

Confirm [workspace isolation](../using-git-worktrees/SKILL.md), plan dependencies and authority. Use [inline execution](../executing-plans/SKILL.md) if delegation is unavailable, disallowed or unsuitable. The coordinator owns the task list, decisions and final integration.

1. Start a fresh implementer for each ready task. Give it the task text, relevant design excerpt, working directory, base, owned files, forbidden changes, permitted tools and acceptance checks. Keep unrelated conversation private. Require [test-first work](../test-driven-development/SKILL.md), self-review and evidence.
2. Answer questions from the design or surface a blocking decision. For missing context, supply the specific gap. On a failed or interrupted run, inspect actual writes and worker status before retrying. Record any check that could not run.
3. Inspect the resulting diff and use a fresh [reviewer](../requesting-code-review/SKILL.md) to check requirements and then code quality. Return concrete findings for correction and re-review. Close the task only with evidence for both checks.
4. Record the revision or diff, test results and decisions. Repeat in dependency order. Use [parallel agents](../dispatching-parallel-agents/SKILL.md) only for independent work.

Review the entire integrated branch across task boundaries, rerun [verification](../verification-before-completion/SKILL.md) and proceed to [branch completion](../finishing-a-development-branch/SKILL.md) within scope.
