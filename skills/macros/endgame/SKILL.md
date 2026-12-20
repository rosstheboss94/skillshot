---
name: endgame
description: "Use when implementation is complete and the user needs to keep, integrate or discard the work."
---

# Endgame

Reuse current [verification](../checkpoint/SKILL.md) for the full relevant suite. Run missing checks. Resolve failures or report the blocker before integration. Identify the actual base, current head, worktree owner, pending review and local changes, including untracked and ignored work that cleanup could lose.

At the end of an implementation combo, follow applicable local close-out instructions within scope. If no integration or cleanup was requested, keep work in place, report the workspace state and remaining risks, and stop. A local close-out procedure cannot authorize extra actions.

Honor a choice the user already made. Otherwise offer the applicable options:

- Merge locally into the agreed base. Confirm the target, integrate and test the merged result.
- Push the intended branch and open a pull request when authorized. Verify the remote, base, head and resulting request. Include scope and test evidence.
- Keep the branch and workspace for later. Report the path and revision.
- Discard only with specific confirmation of the branch, commits and files at risk.

On uncertain writes, read back before retrying. Preserve workspaces needed for review or recovery. Clean up only an authorized, task-owned workspace after checking for unsaved work. Report final branch, tests, integration state and remaining local work.
