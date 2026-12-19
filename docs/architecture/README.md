# How Skillshot works

The Home Repo is the workspace. Its [project guidance](../guides/home-repo.md) describes how to select and verify independent checkouts under `repos/`. AGENTS.md holds the shared rules and CLAUDE.md imports them.

The [catalog](../../skills/passives/using-skillshot/references/catalog.md) groups skills by how they activate. The [startup skill](../../skills/passives/using-skillshot/SKILL.md) keeps passives active, selects macros by task and uses abilities on explicit request. A [combo](../../combos/INDEX.md) combines several skills into an ordered workflow.

The workspace initializer writes editable instructions in `skills/` and creates native discovery entries for Codex and Claude Code that link to those files. The source installer can separately copy standalone skills into a supported host. Evaluation tools in `eval/` are for development only.

The framework adapts the [Superpowers skill set](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills). Task tracking, worktrees, reviews and verification use the host's tools and permissions.
