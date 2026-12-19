# Install Skillshot

## Initialize a workspace

Use Node.js 22 or newer. After release to npm, run `npx skillshot init my-workspace`. Supply a folder name, a quoted path containing spaces, or `.` for the current directory.

To run a local build from the source checkout, use `sh scripts/init.sh ../my-workspace` or `.\scripts\init.ps1 ..\my-workspace`. To test the npm package before publishing, run these commands from the checkout.

```sh
npm pack
npx --package=./skillshot-0.1.0.tgz skillshot init ../my-workspace
```

Open the new folder in Codex or Claude Code. The initializer creates shared skills, combos, a [Home Repo guide](home-repo.md), native discovery entries for both hosts, and an empty `repos/` directory. Clone independent repositories there. The initializer leaves Git setup to you.

Existing AGENTS.md, CLAUDE.md and .gitignore files receive missing guidance once. The initializer saves originals in a local backup directory and reports its path. Reruns restore missing files and stop on conflicting bundled files before writing. Project checkouts and unrelated files are preserved.

The editable source lives under `skills/passives/`, `skills/macros/` and `skills/abilities/`. Each host sees a flat list of names. Workspace guidance activates passives at startup. Macros can be selected automatically. For abilities, the installer sets `allow_implicit_invocation: false` in Codex and `disable-model-invocation: true` in Claude Code and Cursor. Invoke an ability with `$phd` in Codex, `/phd` in Claude Code or `skillshot phd` in workspace chat.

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
| Codex | `.agents/skills` | `$systematic-debugging` |
| Cursor | `.cursor/skills` | `/systematic-debugging` |
| Claude Code | `.claude/skills` | `/systematic-debugging` |

The installer also accepts `--user` in place of the project path. Use one installation per host where practical. Review existing same-name skills before updating. A normal install stops on a mismatch. An update backs up changed files and preserves extra files and unrelated folders. When upgrading a flat installation, review local edits and move the retired `writing-skills` and `diagnosing-skillshot` folders out of discovery. Their replacements are `levelup` and `diagnose`.

This checkout includes [AGENTS.md](../../AGENTS.md) and [CLAUDE.md](../../CLAUDE.md). For a standalone install, reference the installed `using-skillshot/SKILL.md` at session start in the host's project instructions.

Restart the session and try `skillshot help`. With Git and Codex CLI available, `sh scripts/verify_codex.sh` or `.\scripts\verify_codex.ps1` checks discovery in a disposable project. Other hosts require their own native check.
