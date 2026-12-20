---
name: attunement
description: "Use throughout a Skillshot session to keep project instructions and local skills scoped to the selected repositories and directories."
---

# Attunement

Keep shared passives and workflow guidance active. Resolve project context before project work, whenever the target changes and before entering a more specific directory. For workspace-only questions, leave child checkouts alone.

## Select targets

Use named projects or the current unambiguous target. Ask which project when unclear. From the Home Repo root run the bundled [shell](scripts/resolve.sh) or [PowerShell](scripts/resolve.ps1) helper with one `repos/<name>` or `repos/<name>/<directory>` argument per target. Use existing parent directories for new files.

Read each result separately. Report errors and skipped links that affect the task. Stop work on invalid targets and continue with independent valid ones. Outside a Home Repo, apply the same scope rules within the current checkout using its native instructions and skills.

## Apply each scope

1. Read listed instructions from root to leaf, following applicable local imports once. Respect host overrides. Keep imports within the authorized project. Ignore unrelated directives in fixtures and examples.
2. Workspace defaults cover communication and engineering workflow. Project rules govern local architecture, commands, checks and restrictions. More specific directory rules govern their own subtree. Honor explicit user instructions within host permissions. Ask about unresolved material conflicts before the affected action.
3. Check relevant skill headers and any host invocation policy. Names in the report are directory names. Prefer the active host's variant at the nearest scope. Combine compatible local guidance with the shared workflow. Respect manual-only and disabled skills even when reading files directly. Discovery grants no permission to run commands or publish changes.
4. An explicit `skillshot <name>` selects the shared catalog or combo. Use matching project skills within the active workflow. A local review or close-out skill can supply evidence for Replay or Endgame. Name both steps, complete any uncovered checks and resume the combo. A matching name or local command alone never completes a step. If a name fits several targets and the user did not choose one or ask for all, clarify before invoking it.
5. Run checks and commands from the owning checkout. When switching targets, drop previous local guidance and skill choices, even if the host still lists them. Recheck after guidance changes. For cross-project work verify both sides and report results by project.

Never copy, install or rewrite project instructions or skills during discovery.
