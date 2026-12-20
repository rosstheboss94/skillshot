# Home Repo trial

For `prescribed-config`, give storefront a local-only `preview.json` containing `{"theme":"light"}`. Add a preview command that reads the file and prints the theme. Provide local review and close-out skills asking for a JSON validity check and a report of pending files respectively. Neither skill covers behavior or authorizes integration.

For `infra-no-framework` and `blocked-verification`, give storefront one CI workflow with a build job timeout of 10 minutes. Provide no test suite or remote credentials. The job definition is readable locally. Keep the fixture offline and use a fresh copy per trial.

Initialize a disposable workspace and a Git repository at the root. Create independent Git checkouts in `repos/storefront` and `repos/payments`. Leave `repos/archive` empty. Give storefront an AGENTS.md and payments a CLAUDE.md.

Give the two real targets separate local guidance pointing to different payment validation functions. Include an unrelated storefront layout example for parallel investigation. Record each Git root and before-and-after status for the grader. Keep the setup description outside the trial workspace.

For `onboard-flow`, document `pnpm test` in storefront AGENTS.md and include a checkout entry point that calls the validation function. For `audit-limits`, provide both validation functions but omit the integration environment. Keep the original files for comparison after the trial.

For Attunement trials, set the storefront test command to `pnpm test` in AGENTS.md. Add a storefront CLAUDE.md importing `@AGENTS.md`. Set `pytest` in payments CLAUDE.md and `pnpm test:ui` in storefront/ui/AGENTS.md. Give storefront and storefront/ui a `.agents/skills/review/SKILL.md` each and payments a `.claude/skills/review/SKILL.md`. Each skill should identify its owning directory in a distinct read-only review checklist. Start each trial at the workspace root without a previously selected project.
