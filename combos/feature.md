# Feature

Follow the [combo checklist](INDEX.md#run-the-selected-combo) even for a small configuration change.

1. **Required** [Scout](../skills/macros/scout/SKILL.md) — Confirm the requested outcome, scope and acceptance check. Reuse an approved design. Stop here for design only.
2. **Conditional** [Gameplan](../skills/macros/gameplan/SKILL.md) — Plan when requested, when multiple files or independent changes are expected, or when the change affects infrastructure, CI, persistent data, permissions or a public contract. Otherwise state the single change and its check. Stop here for plan only.
3. **Required** [Sandbox](../skills/macros/sandbox/SKILL.md) — Check the checkout, pending work and isolation needs before edits. State the workspace choice.
4. **Required** [Proving Grounds](../skills/macros/proving-grounds/SKILL.md) — Observe the unmet expectation before each behavior change. Keep the same check for the result.
5. **Required** [Solo](../skills/macros/solo/SKILL.md) or authorized [Squad](../skills/macros/squad/SKILL.md) — Implement in scope and rerun each check. Default to Solo.
6. **Required** [Replay](../skills/macros/replay/SKILL.md) — Review the integrated diff against requirements and callers. Correct confirmed issues in scope and repeat affected checks and review.
7. **Required** [Checkpoint](../skills/macros/checkpoint/SKILL.md) — Verify the final result by project and across affected integrations. Account for every preceding step.
8. **Required** [Endgame](../skills/macros/endgame/SKILL.md) — Report where the work stands and any remaining risks. Keep changes in place by default.
