# Combos

Use `skillshot <combo> <task>` or match the requested outcome below. A single requested activity such as diagnosis, planning or review uses its [macro](../skills/passives/using-skillshot/references/catalog.md#macros). An implementation request uses a combo even for a one-line edit or a prescribed fix.

| Combo | Outcome | Example |
|---|---|---|
| [feature](feature.md) | Add or change intended behavior, including configuration | `skillshot feature add receipt downloads` |
| [bug-fix](bug-fix.md) | Restore expected behavior, even with a proposed solution | `skillshot bug-fix fix duplicate receipts` |
| [refactor](refactor.md) | Improve structure while preserving behavior | `skillshot refactor extract receipt formatting` |
| [audit](audit.md) | Report evidence-backed findings, read-only | `skillshot audit check receipt totals for rounding errors` |
| [onboard](onboard.md) | Explain an unfamiliar project, read-only | `skillshot onboard show how storefront generates receipts` |

## Run the selected combo

Read the combo and list its steps in order through the requested stopping point. Keep this checklist active across macros, local skills, handoffs and interruptions. Resume at the first unfinished step. Reuse prior work only with current evidence. Keep the depth proportional to the change.

- **Required** means complete the named step. If impossible, mark it blocked with the missing evidence. Continue independent work only. Never report the affected outcome as complete.
- **Conditional** becomes required when its trigger applies. Otherwise mark it skipped and give the concrete reason. Recheck when scope changes.
- **Optional** means use it when helpful and authorized. For alternatives, name the chosen route once.

Show a compact status line before work, on progress and at handoff. Group adjacent steps in one update for small tasks. Include the outcome or evidence for completed steps, the current step, skips with reasons and blockers. A local preview setting could look like this.

`Feature | Scout ✓ preview theme | Gameplan skipped (one local setting) | Sandbox ✓ clean checkout | Proving Grounds → Solo → Replay → Checkpoint → Endgame`

Read each selected skill before executing it. Project skills supply local methods within these steps. Name both when one check satisfies both. Resolve conflicts under the active instructions and disclose affected steps. No combo grants authority to delegate, publish, integrate, deploy or discard work.

For a design, plan or investigation only, verify the requested report and stop at that boundary. Keep chat-only and read-only work free of writes, including plan files and worktrees. Later implementation steps are outside scope. After any further edit, reopen affected steps, including Replay and Checkpoint. Close only when the checklist and evidence agree.
