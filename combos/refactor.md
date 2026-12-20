# Refactor

Follow the [combo checklist](INDEX.md#run-the-selected-combo). Preserve observable behavior.

1. **Required** [Scout](../skills/macros/scout/SKILL.md) — Identify the structural problem, callers and contracts. Separate any requested behavior change. Stop for design only.
2. **Required** [Gameplan](../skills/macros/gameplan/SKILL.md) — Define small reversible steps and equivalence checks. Stop for plan only.
3. **Required** [Sandbox](../skills/macros/sandbox/SKILL.md) — Check the checkout, pending work and isolation needs before edits. State the workspace choice.
4. **Required** [Proving Grounds](../skills/macros/proving-grounds/SKILL.md) — Capture a passing baseline. Add characterization checks for missing coverage and record pre-existing failures separately.
5. **Required** [Solo](../skills/macros/solo/SKILL.md) or authorized [Squad](../skills/macros/squad/SKILL.md) — Restructure one boundary at a time. Default to Solo. Rerun the unchanged baseline after each step and investigate differences.
6. **Required** [Replay](../skills/macros/replay/SKILL.md) — Check the integrated diff for behavior drift, missed callers and unrelated edits. Recheck any corrections.
7. **Required** [Checkpoint](../skills/macros/checkpoint/SKILL.md) — Compare final results with the baseline and report any untested contracts.
8. **Required** [Endgame](../skills/macros/endgame/SKILL.md) — Report the final workspace state and preserve work unless another action is authorized.
