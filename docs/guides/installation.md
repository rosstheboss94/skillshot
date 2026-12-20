# Install Skillshot

## Initialize a workspace

With Node.js 22 or newer, run `npx skillshot init my-workspace`. Supply a folder name, a quoted path containing spaces, or `.` for the current directory.

To run a local build from the source checkout, use `sh scripts/init.sh ../my-workspace` or `.\scripts\init.ps1 ..\my-workspace`. To test the npm package before publishing, run these commands from the checkout.

```sh
npm pack
npx --package=./skillshot-0.2.0.tgz skillshot init ../my-workspace
```

Open the new folder in Codex, Grok Build or Claude Code. The initializer creates shared skills, combos, a [Home Repo guide](home-repo.md), native discovery entries and an empty `repos/` directory. Clone independent repositories there. The initializer leaves Git setup to you.

Existing AGENTS.md, CLAUDE.md and .gitignore files receive missing guidance once. The initializer saves originals in a local backup directory and reports its path. Reruns restore missing files and stop on conflicting bundled files before writing. Project checkouts and unrelated files are preserved.

The editable source lives under `skills/passives/`, `skills/macros/` and `skills/abilities/`. Each host sees a flat list of names. Workspace guidance activates passives at startup. Macros can be selected automatically. For abilities, the installer sets `allow_implicit_invocation: false` in Codex and `disable-model-invocation: true` in Claude Code and Cursor. Invoke an ability with `$phd` in Codex, `/phd` in Claude Code or `skillshot phd` in workspace chat.

Attunement discovers child skills by path. Check the selected skill's frontmatter and any `agents/openai.yaml` before use. Preserve `disable-model-invocation: true` and `allow_implicit_invocation: false` when switching hosts. Discovery does not add child skills to the host's command menu.

## Update an existing workspace

Run these commands from the Home Repo root with Node.js 22 or newer. You can replace `.` with a path to another workspace.

```sh
npx skillshot@latest version
npx skillshot@latest update . --dry-run
npx skillshot@latest update .
```

`version [workspace]` compares the installed workspace with the running CLI. Using `@latest` asks npm for the latest release. The CLI itself works offline and `--version` prints only its own version. From a source checkout, use `node bin/skillshot.mjs version ../my-workspace` and `node bin/skillshot.mjs update ../my-workspace --dry-run`. The corresponding `scripts/version` and `scripts/update` wrappers accept the same arguments with either `.sh` or `.ps1`.

The preview lists the same additions, replacements and preserved edits as the update without writing workspace files or backups. Updates refresh the bundled skills, host discovery entries, combos, Home Repo guide and generated subagents. They restore missing bundled files. Skillshot uses your current `skillshot.json` and `agents/<role>/AGENT.md` to generate the definitions. It leaves other files and child projects in `repos/` alone.

An unchanged Skillshot section in `AGENTS.md` receives new guidance in place. Personal text around it stays intact. Skillshot preserves customized sections and locally edited bundled files. Review paths marked `Preserve local edits` and merge any desired upstream changes manually. A current version can include local overrides. Missing imports and ignore entries are appended once. Replaced files are saved under the printed `skillshot-backup-*` directory with their original relative paths.

Keep `.skillshot/workspace.json` with the workspace. It records the version and file fingerprints for future comparisons. Version 0.1.0 workspaces are recognized using their installed notice and configuration. Updating them requires no reinitialization. The updater refuses downgrades, invalid metadata and linked managed paths. Start a fresh agent session after an update.

## Shared subagents

Initialization reads [skillshot.json](../../skillshot.json) and `agents/<role>/AGENT.md` to create six project roles for each configured host. Generation requires only Node.js. The first paragraph in each `AGENT.md` describes when to select the role. The remaining paragraphs provide the shared instructions. Main sessions and built-in agents retain their existing model settings.

| Host | Settings per role | Generated file | Check available models |
|---|---|---|---|
| [Codex](https://developers.openai.com/codex/subagents/) | `codex.model`, `codex.effort` | `.codex/agents/<role>.toml` | `codex debug models` |
| [Grok Build Terminal UI](https://docs.grok.com/build/features/subagents) | `grok.model`, `grok.effort` | `.grok/agents/<role>.md` | `grok models` and `/model` |
| [Claude Code](https://code.claude.com/docs/en/sub-agents) | `claude.model`, `claude.effort` | `.claude/agents/<role>.md` | `/model` and [model configuration](https://code.claude.com/docs/en/model-config) |

Skillshot selects `grok-4.7` for Grok Build. For Claude Code it selects `claude-opus-5-5` for architect and `claude-sonnet-5-5` for the other roles. All three hosts start with `xhigh` for architect, `high` for implementer, reviewer and security, and `medium` for researcher and tester.

Existing workspaces keep their configured hosts. To enable Claude Code or Grok Build, add the corresponding object alongside `codex` for all six roles. For example, use `"claude": { "model": "claude-sonnet-5-5", "effort": "high" }` for reviewer. Choose a model ID and effort your account supports. Claude Code can override effort through `CLAUDE_CODE_EFFORT_LEVEL` or organization policy.

Run `npx skillshot sync-agents .` after editing workspace sources. From the source checkout use `sh scripts/sync-agents.sh .` or `.\scripts\sync-agents.ps1 .`. The command backs up replaced definitions and stops on a conflicting unmanaged file. Review generated files before trusting a project. Start a new session at the workspace root to use updated roles.

In a trusted workspace, use `codex debug prompt-input` to inspect Codex roles. For Grok, run `grok inspect` and look for six project agents alongside the built-ins. Use `/config-agents` to inspect a role. In Claude Code, use `/doctor` to check for duplicate definitions. Check the generated Markdown headers for each host's configured model and effort. Discovery alone cannot verify account access or runtime effort.

## Install standalone skills from source

For skill-only installation, run the command from the Skillshot source directory, replacing `.` with an existing project path. Choose `codex`, `cursor` or `claude`.

```sh
sh scripts/install.sh codex .
sh scripts/install.sh codex . --update
```

```powershell
.\scripts\install.ps1 codex .
.\scripts\install.ps1 codex . --update
```

| Host | Project skill directory | Example |
|---|---|---|
| Codex | `.agents/skills` | `$hunt` |
| Cursor | `.cursor/skills` | `/hunt` |
| Claude Code | `.claude/skills` | `/hunt` |

The installer also accepts `--user` in place of the project path. Use one installation per host where practical. Review existing same-name skills before updating. A normal install stops on a mismatch. An update backs up changed files and preserves extra files and unrelated folders. When upgrading a flat installation, review local edits and move the retired `writing-skills` and `diagnosing-skillshot` folders out of discovery. Their replacements are `levelup` and `diagnose`.

This checkout includes [AGENTS.md](../../AGENTS.md) and [CLAUDE.md](../../CLAUDE.md). For a standalone install, reference the installed `using-skillshot/SKILL.md` at session start in the host's project instructions.

Restart the session and try `skillshot help`. With Git and Codex CLI available, `sh scripts/verify_codex.sh` or `.\scripts\verify_codex.ps1` checks discovery in a disposable project. Other hosts require their own native check.
