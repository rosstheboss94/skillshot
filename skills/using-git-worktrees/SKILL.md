---
name: using-git-worktrees
description: "Use before executing a plan or when work needs an isolated branch and checkout."
---

# Using Git Worktrees

Inspect the target root, branch, status, base revision and `git worktree list --porcelain`. Compare Git's absolute git-dir and common-dir to detect an existing linked worktree. Reuse the intended isolated workspace when present.

Prefer the host's supported isolation or the project's documented location. Otherwise choose a free directory outside the checkout. Verify any in-project parent is ignored with `git check-ignore`. Check that the proposed branch and path are free. Use `git worktree add -b <branch> <path> <base>` for a new branch. Preserve the original checkout and any uncommitted work the task depends on.

In the selected workspace, verify the Git root, branch and starting revision. Use the project's setup instructions and run baseline checks. Report pre-existing failures separately and establish whether they block the requested change. Return the verified path, branch, base and baseline to the executor. Record who owns cleanup for [branch completion](../finishing-a-development-branch/SKILL.md).
