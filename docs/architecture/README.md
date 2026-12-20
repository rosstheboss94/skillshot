# How Skillshot works

The Home Repo is the workspace. Its [project guidance](../guides/home-repo.md) describes how to select and verify independent checkouts under `repos/`. AGENTS.md holds the shared rules and CLAUDE.md imports them.

The [catalog](../../skills/passives/using-skillshot/references/catalog.md) groups skills by how they activate. The [startup skill](../../skills/passives/using-skillshot/SKILL.md) keeps passives active, selects macros by task and uses abilities on explicit request.

A macro handles one task and returns its result to the caller. It can use supporting skills within that task. A [combo](../../combos/INDEX.md) chooses the sequence and stopping point for a larger outcome. For example, Hunt returns a diagnosis. The bug-fix combo uses that diagnosis to guide a regression test, correction and final verification. Audit and onboard keep all their steps read-only.

[Attunement](../../skills/passives/attunement/SKILL.md) resolves project scope on demand. Its read-only helper verifies Git roots and returns instruction and skill paths per target. The agent reads the relevant files and applies local rules. Discovery leaves host menus and child checkouts unchanged.

The workspace initializer writes editable instructions in `skills/` and creates native discovery entries for Codex and Claude Code that link to those files. The source installer can separately copy standalone skills into a supported host. Evaluation tools in `eval/` are for development only.

[Role selection](../../skills/passives/using-skillshot/references/delegation.md) assigns authorized work to a specialist. Role instructions live under `agents/`. [skillshot.json](../../skillshot.json) supplies settings for subagents only. Initialization and `sync-agents` generate TOML for Codex and Markdown for Grok Build and Claude Code. Static validation checks each host's definitions against the sources.

Initialization and updates share the package file list and the backup and rollback code. The updater compares text with normalized line endings against fingerprints in `.skillshot/workspace.json`. Only the package supplies destination paths. For v0.1.0, `scripts/lib/workspace-0.1.0.json` records the original guidance and SHA-256 fingerprints of a clean workspace initialized from the published package. Editable role sources and settings remain workspace inputs. The preview and apply commands build the same change list.

The framework adapts the [Superpowers skill set](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills). Task tracking, worktrees, reviews and verification use the host's tools and permissions.
