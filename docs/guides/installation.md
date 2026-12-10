# Installation and configuration

Review the checkout and upstream notices before installation. The Bash and PowerShell commands use Node.js 22 or newer and require no package installation. Skill bodies require a compatible agent. The optional custom ability helper has its own requirements.

From the Skillshot checkout, run one command for an **existing** target project directory.

```sh
sh scripts/install.sh codex /path/to/project
sh scripts/install.sh cursor /path/to/project
sh scripts/install.sh claude /path/to/project
```

On Windows use PowerShell, for example `.\scripts\install.ps1 codex 'C:\path\to\project'`.

## Install for your user account

Pass `--user` in place of the project path to make the skills available across projects for your account.

```sh
sh scripts/install.sh codex --user
sh scripts/install.sh cursor --user
sh scripts/install.sh claude --user
```

On Windows use `.\scripts\install.ps1 codex --user`. The installer uses your home directory and writes to `~/.agents/skills` for Codex, `~/.cursor/skills` for Cursor, or `~/.claude/skills` for Claude Code. You can also manually copy the skill folders into those locations. Keep them as siblings so inter-skill links resolve. [Platform compatibility](platforms.md)

Use `sh scripts/validate.sh` or `.\scripts\validate.ps1` for static validation. Use `sh scripts/verify_codex.sh` or `.\scripts\verify_codex.ps1` for native discovery verification with Git and the Codex CLI on your path.

Reopening the host may be necessary after installation. Try `skillshot help which skill should I use to review this branch?` in the agent chat. The skill selector also lists `skillshot-help` for explicit invocation. Confirm you selected the intended copy if another skill shares a name. Choose one installation scope per host for Skillshot when practical.

## Update an existing installation

Add `--update` to update the files at the chosen project or user scope.

```sh
sh scripts/install.sh codex /path/to/project --update
sh scripts/install.sh codex --user --update
```

On Windows, use `.\scripts\install.ps1 codex --user --update`. The same option works for Cursor and Claude Code.

The updater replaces changed bundled files and adds missing ones. It prints the path to a backup of replaced files outside skill discovery. Custom abilities, unrelated skills, and files absent from the current bundle stay in place. If an older release installed a skill under a retired name, review that folder separately before moving it out of discovery. A repeat update with no changes creates no backup. A regular install still stops if an installed skill differs from the bundle.

Type `skillshot setup` in agent chat to list effective preferences, or include a request to change them. For explicit invocation, use `$skillshot-setup` in Codex or `/skillshot-setup` in Cursor and Claude Code. By default, Skillshot inherits the current model and enables delegation and parallel execution where the host permits them. The default effort is `xhigh` for the orchestrator and `medium` for other roles, subject to host support. Copy the [TOML sample](../../skills/skillshot-setup/references/models.example.toml) to a trusted project's `.skillshot/models.toml` or the equivalent under your home directory. Replace sample placeholders. See the [role fields and precedence](../../skills/skillshot-setup/references/routing.md).

Run a named ability by typing `skillshot <ability>` in agent chat, for example `skillshot bug-fix investigate this failing test`. See the [ability IDs and titles](../../skills/skillshot-mode/references/abilities/INDEX.md).

Use `skillshot levelup` to save a reusable project workflow. Its file lives under the installed `skillshot-mode/references/abilities/custom/` directory. See [custom ability authoring and lookup](../../skills/skillshot-mode/references/custom-abilities.md).

Native accounts, model access and tool permissions stay with the host. For PR workflows, configure a compatible forge integration independently and authorize the appropriate actions. See the [platform matrix](platforms.md).
