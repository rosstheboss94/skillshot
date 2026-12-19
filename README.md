# Skillshot

One workspace for independent projects. Start Codex or Claude Code at the root and use the same skills and abilities across every repository in `repos/`.

## Create a workspace

Use Node.js 22 or newer. Once the package is published, run the following command, replacing `my-workspace` with your folder name. Use `.` for the current directory.

```sh
npx skillshot init my-workspace
```

From the source checkout, run `node bin/skillshot.mjs init ../my-workspace`. See [installation](docs/guides/installation.md) for local package testing and existing workspaces.

```text
my-workspace/
├── AGENTS.md
├── CLAUDE.md
├── skills/
├── abilities/
├── docs/
└── repos/
    ├── storefront/
    └── payments/
```

The installer creates an empty `repos/`. Clone your projects there. Each keeps its history and local instructions. Put shared guidance in `AGENTS.md`. Claude Code imports it through `CLAUDE.md`.

## Pick your loadout

**Skills** handle individual tasks. **Abilities** combine skills into workflows. Describe the outcome or use these commands in chat.

```text
skillshot help
skillshot feature add a receipt to the storefront checkout
skillshot bug-fix find and fix dropped rows in the payments export
skillshot review check the changes across both projects
```

[Skill catalog](skills/using-skillshot/references/abilities.md) · [Abilities](abilities/INDEX.md) · [Home Repo guide](docs/guides/home-repo.md) · [Architecture](docs/architecture/README.md) · [Contributing](docs/guides/contributing.md)

Skillshot adapts the [Superpowers skills](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills) and [Matt Pocock's Home Repo pattern](https://www.aihero.dev/the-home-repo-pattern). See the [upstream notice](NOTICE).
