# Work from one Home Repo

Start Codex, Grok Build or Claude Code in the workspace root. The root AGENTS.md holds shared instructions. CLAUDE.md imports those instructions and can also hold Claude-specific guidance. Shared skills live in `skills/`. Workflows in `combos/` combine them. All projects use this one installation.

## Keep the workspace current

Run `npx skillshot@latest version` from this root to compare versions. Preview with `npx skillshot@latest update . --dry-run`, then run `npx skillshot@latest update .` to apply changes. Check any reported local overrides, retain `.skillshot/workspace.json` and restart your session. Updates leave child repositories alone.

## Add a project

Clone an independent Git repository under `repos/<name>/`. The workspace ignores `repos/` so each project owns its history. Start a new session from the workspace root and name one or more projects in your request.

For authorized delegation, see [subagent roles](../../skills/passives/using-skillshot/references/delegation.md). Codex, Grok Build and Claude Code role settings live in [skillshot.json](../../skillshot.json). After editing them, run `npx skillshot sync-agents .` with the published package and start a new session. These settings apply only to named workspace subagents.

```text
Compare how storefront and payments validate amounts. Read only.
skillshot bug-fix fix missing rows in the storefront export
```

## Resolve targets before work

Use [Attunement](../../skills/passives/attunement/SKILL.md) for each target. Keep workspace tooling at the root and each project's branches, builds and checks in its own checkout. Ask `skillshot attune storefront` in chat to inspect the scope without running local skills.

To inspect two targets directly, run one of these commands from the workspace root with Node.js 22+ and Git available.

```sh
sh skills/passives/attunement/scripts/resolve.sh repos/storefront/ui repos/payments
```

```powershell
.\skills\passives\attunement\scripts\resolve.ps1 repos/storefront/ui repos/payments
```

Each result lists instruction files from the project root down to the target. For each skill name, the helper lists the `.agents/skills/` and `.claude/skills/` variants from the closest directory that defines it. For example, a `ui` skill named `replay` replaces the storefront default only under `ui`. Payments keeps its own `replay`. An explicit `skillshot replay` still selects the shared workflow.

Pass existing directories. The helper rejects paths outside the selected checkout, including nested Git repositories, and reports skipped links. A failed target returns an error and exit code 1 alongside any usable results. No child files are executed or changed during discovery.
