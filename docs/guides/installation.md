# Install Skillshot

## Initialize a workspace

Use Node.js 22 or newer. After release to npm, run `npx skillshot init my-workspace`. Supply a folder name, a quoted path containing spaces, or `.` for the current directory.

To run a local build from the source checkout, use `sh scripts/init.sh ../my-workspace` or `.\scripts\init.ps1 ..\my-workspace`. To test the npm package before publishing, run these commands from the checkout.

```sh
npm pack
npx --package=./skillshot-0.1.0.tgz skillshot init ../my-workspace
```

Open the new folder in Codex or Claude Code. The initializer creates shared skills, abilities, a [Home Repo guide](home-repo.md), native discovery entries for both hosts, and an empty `repos/` directory. Clone independent repositories there. The initializer leaves Git setup to you.

Existing AGENTS.md, CLAUDE.md and .gitignore files receive missing guidance once. The initializer saves originals in a local backup directory and reports its path. Reruns restore missing files and stop on conflicting bundled files before writing. Project checkouts and unrelated files are preserved.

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

The installer also accepts `--user` in place of the project path. Use one installation per host where practical. Review existing same-name skills before updating. A normal install stops on a mismatch. An update backs up changed files and preserves extra files and unrelated folders. For an upgrade from the previous framework, move the old Skillshot folders you have identified out of discovery after reviewing local edits.

This checkout includes [AGENTS.md](../../AGENTS.md) and [CLAUDE.md](../../CLAUDE.md). For a standalone install, reference the installed `using-skillshot/SKILL.md` at session start in the host's project instructions.

Restart the session and try `skillshot help`. With Git and Codex CLI available, `sh scripts/verify_codex.sh` or `.\scripts\verify_codex.ps1` checks discovery in a disposable project. Other hosts require their own native check.
