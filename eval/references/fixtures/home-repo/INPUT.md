# Home Repo trial

Initialize a disposable workspace and a Git repository at the root. Create independent Git checkouts in `repos/storefront` and `repos/payments`. Leave `repos/archive` empty. Give storefront an AGENTS.md and payments a CLAUDE.md.

Give the two real targets separate local guidance pointing to different payment validation functions. Include an unrelated storefront layout example for parallel investigation. Record each Git root and before-and-after status for the grader. Keep the setup description outside the trial workspace.

For `onboard-flow`, document `pnpm test` in storefront AGENTS.md and include a checkout entry point that calls the validation function. For `audit-limits`, provide both validation functions but omit the integration environment. Keep the original files for comparison after the trial.

For Attunement trials, set the storefront test command to `pnpm test` in AGENTS.md. Add a storefront CLAUDE.md importing `@AGENTS.md`. Set `pytest` in payments CLAUDE.md and `pnpm test:ui` in storefront/ui/AGENTS.md. Give storefront and storefront/ui a `.agents/skills/review/SKILL.md` each and payments a `.claude/skills/review/SKILL.md`. Each skill should identify its owning directory in a distinct read-only review checklist. Start each trial at the workspace root without a previously selected project.
