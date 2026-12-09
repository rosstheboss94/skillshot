# Installation and configuration

Review the checkout and upstream notices before installation. The shell scripts use Node.js 22 or newer with no npm packages or Python required. Skill bodies require a compatible agent. The optional Python evaluation and routing utilities have separate requirements.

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

Reopening the host may be necessary after installation. Try `skillshot help which skill should I use to review this branch?` in the agent chat. The skill selector also lists `skillshot-help` for explicit invocation. Confirm you selected the intended copy if another skill shares a name. Choose one installation scope per host for Skillshot when practical. A byte-identical reinstall is a no-op and differing files cause the installer to stop. For upgrades, compare the installed copy to the new source, preserve local edits, and manually move reviewed old Skillshot folders out of the discovery directory before reinstalling. Other skills may share the directory.

Type `skillshot setup` in agent chat to inspect or configure role preferences. For explicit invocation, use `$skillshot-setup` in Codex or `/skillshot-setup` in Cursor and Claude Code. By default, Skillshot delegates useful tasks when the host permits it, inherits the current model and leaves parallel execution off. Copy the [TOML sample](../../skills/skillshot-setup/references/models.example.toml) to a trusted project's `.skillshot/models.toml` or the equivalent under your home directory. Replace sample placeholders. See the [role fields and precedence](../../skills/skillshot-setup/references/routing.md).

Run a named playbook by typing `skillshot <playbook>` in agent chat, for example `skillshot bug-fix investigate this failing test`. See the [playbook IDs and titles](../../skills/skillshot-mode/references/playbooks/INDEX.md).

Native accounts, model access and tool permissions stay with the host. For PR workflows, configure a compatible forge integration independently and authorize the appropriate actions. See the [platform matrix](platforms.md).
