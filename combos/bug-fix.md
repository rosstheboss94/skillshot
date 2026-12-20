# Bug fix

Follow the [combo checklist](INDEX.md#run-the-selected-combo). A proposed patch is a hypothesis. Reuse a confirmed reproduction and cause when they still apply.

1. **Required** [Hunt](../skills/macros/hunt/SKILL.md) — Confirm the symptom, expected behavior and cause. Stop for investigation only. Resolve uncertainty before changing behavior.
2. **Conditional** [Gameplan](../skills/macros/gameplan/SKILL.md) — Plan when requested, when multiple files or independent changes are expected, or when the fix affects infrastructure, CI, persistent data, permissions or a public contract. Otherwise state the bounded fix and check. Stop for plan only.
3. **Required** [Sandbox](../skills/macros/sandbox/SKILL.md) — Check the checkout, pending work and isolation needs before edits. State the workspace choice.
4. **Required** [Proving Grounds](../skills/macros/proving-grounds/SKILL.md) — Turn the reproduction into a failing regression check. Reuse Hunt's result if repeatable.
5. **Required** [Solo](../skills/macros/solo/SKILL.md) — Apply the smallest correction and rerun the regression. Return to Hunt on conflicting evidence.
6. **Required** [Replay](../skills/macros/replay/SKILL.md) — Review the diff for root cause coverage, neighboring behavior and unintended changes. Recheck any corrections.
7. **Required** [Checkpoint](../skills/macros/checkpoint/SKILL.md) — Verify the original case and adjacent cases on the final revision. Report the cause, evidence and remaining uncertainty.
8. **Required** [Endgame](../skills/macros/endgame/SKILL.md) — Report the final workspace state and preserve work unless another action is authorized.
