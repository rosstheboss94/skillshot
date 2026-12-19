---
name: finishing-a-development-branch
description: "Use when implementation is complete and the user needs to keep, integrate or discard the work."
---

# Finishing A Development Branch

Run [verification](../verification-before-completion/SKILL.md) for the full relevant suite. Resolve failures or report the blocker before integration. Identify the actual base, current head, worktree owner, pending review and local changes, including untracked and ignored work that cleanup could lose.

Honor a choice the user already made. Otherwise offer the applicable options:

- Merge locally into the agreed base. Confirm the target, integrate and test the merged result.
- Push the intended branch and open a pull request when authorized. Verify the remote, base, head and resulting request. Include scope and test evidence.
- Keep the branch and workspace for later. Report the path and revision.
- Discard only with specific confirmation of the branch, commits and files at risk.

On uncertain writes, read back before retrying. Preserve workspaces needed for review or recovery. Clean up only an authorized, task-owned workspace after checking for unsaved work. Report final branch, tests, integration state and remaining local work.
