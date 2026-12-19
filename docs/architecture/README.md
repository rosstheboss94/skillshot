# How Skillshot works

The Home Repo is the workspace. Its [project guidance](../guides/home-repo.md) describes how to select and verify independent checkouts under `repos/`. AGENTS.md holds the shared rules and CLAUDE.md imports them.

A [skill](../../skills/using-skillshot/references/abilities.md) describes a capability. An [ability](../../abilities/INDEX.md) combines multiple skills into an ordered workflow. The [startup skill](../../skills/using-skillshot/SKILL.md) selects by intent or explicit chat command.

The workspace initializer writes editable instructions in `skills/` and creates native discovery entries for Codex and Claude Code that link to those files. The source installer can separately copy standalone skills into a supported host. Evaluation tools in `skills/eval/` are for development only.

The framework adapts the [Superpowers skill set](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills). Task tracking, worktrees, reviews and verification use the host's tools and permissions.
