# Skillshot

One workspace for independent projects. Start Codex, Grok Build or Claude Code at the root and use the same skills and combos across every repository in `repos/`.

## Create a workspace

With Node.js 22 or newer, run [Skillshot from npm](https://www.npmjs.com/package/skillshot) to create a new folder. Replace `my-workspace` with your folder name.

```sh
npx skillshot init my-workspace
```

To use the current folder instead, run

```sh
npx skillshot init .
```

From the source checkout, run `node bin/skillshot.mjs init ../my-workspace`. See [installation](docs/guides/installation.md) for local package testing and existing workspaces.

```text
my-workspace/
├── AGENTS.md
├── CLAUDE.md
├── skillshot.json
├── agents/
├── skills/
│   ├── passives/
│   ├── macros/
│   └── abilities/
├── combos/
├── docs/
└── repos/
    ├── storefront/
    └── payments/
```

The installer creates an empty `repos/`. Clone your projects there. Each keeps its history and local instructions. Put shared guidance in `AGENTS.md`. Claude Code imports it through `CLAUDE.md`.

## Pick your loadout

| Type | When it runs | Examples |
|---|---|---|
| Passives | Always active | Using Skillshot, Attunement, Quickshot |
| Macros | One task, selected automatically or called directly | `hunt`, `gameplan`, `replay` |
| Abilities | You ask for one | `phd`, `levelup`, `diagnose` |
| Combos | Several skills work together on one goal | `feature`, `bug-fix`, `refactor`, `audit`, `onboard` |

Describe your task or use a command in chat. Each macro uses its folder name as its command. Find all 12 in the [macro catalog](skills/passives/using-skillshot/references/catalog.md#macros).

```text
skillshot help
skillshot attune storefront
skillshot feature add a receipt to the storefront checkout
skillshot bug-fix find and fix dropped rows in the payments export
skillshot refactor extract the payments parser without changing its behavior
skillshot audit check the storefront and payments validation rules for mismatches
skillshot onboard show me how checkout works in storefront
skillshot scout explore receipt options for storefront
skillshot gameplan plan the approved checkout changes
skillshot hunt investigate the dropped payments
skillshot replay review the changes across both projects
```

Use `hunt` to find a cause and `bug-fix` to correct it and verify the result. Both `audit` and `onboard` are read-only. See the [combo index](combos/INDEX.md) for examples and stopping points.

[Attunement](skills/passives/attunement/SKILL.md) checks project instructions and skills as you switch targets. Use `skillshot attune storefront` to see which files apply without running a project skill. Child repositories keep their own files and settings.

[Quickshot](skills/passives/quickshot/SKILL.md) keeps updates, questions and answers short by default. Type `skillshot phd` to expand the last answer, or name a topic such as `skillshot phd why did the retry create two orders?` The next reply returns to Quickshot. Use `skillshot quickshot` to simplify an answer again.

## Shared subagents

[skillshot.json](skillshot.json) sets each host's model and reasoning effort for the six shared [subagent roles](skills/passives/using-skillshot/references/delegation.md). Codex, Grok Build and Claude Code use the same instructions from `agents/<role>/AGENT.md`. Main sessions keep their own settings. These roles apply when delegation is authorized.

After editing the settings or role instructions, run `npx skillshot sync-agents .` from the workspace root. From a source checkout use `node bin/skillshot.mjs sync-agents .`. See [installation](docs/guides/installation.md#shared-subagents) for details.

[Skill catalog](skills/passives/using-skillshot/references/catalog.md) · [Combos](combos/INDEX.md) · [Home Repo guide](docs/guides/home-repo.md) · [Architecture](docs/architecture/README.md) · [Contributing](docs/guides/contributing.md)

Skillshot adapts the [Superpowers skills](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills) and [Matt Pocock's Home Repo pattern](https://www.aihero.dev/the-home-repo-pattern). See the [upstream notice](NOTICE).
