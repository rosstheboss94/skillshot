# Work from one Home Repo

Start Codex or Claude Code in the workspace root. The root AGENTS.md holds shared instructions. CLAUDE.md imports those instructions and can also hold Claude-specific guidance. Shared skills live in `skills/`. Workflows in `abilities/` combine them. All projects use this one installation.

## Add a project

Clone an independent Git repository under `repos/<name>/`. The workspace ignores `repos/` so each project owns its history. Start a new session from the workspace root and name one or more projects in your request.

```text
Compare how storefront and payments validate amounts. Read only.
skillshot bug-fix fix missing rows in the storefront export
```

## Resolve targets before work

1. List immediate directories under `repos/` when needed. Use the named projects or those already selected. Ask which project if the target is ambiguous. Work in the workspace root for shared tooling and guidance.
2. For each project compare its canonical path with `git -C repos/<name> rev-parse --show-toplevel`. An empty directory can resolve to the enclosing Home Repo. Report missing or mismatched roots and continue independent work in valid projects.
3. Read the project's AGENTS.md and CLAUDE.md when present, following imports once. Check applicable nested instructions, local commands and documentation. Resolve material conflicts before acting.
4. Run each command in the selected checkout. Keep branches, changes, builds and tests scoped to their owner. For cross-project work check both sides of the interface and the combined result. Report evidence by project.
