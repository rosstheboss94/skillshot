# Audit

Follow the [combo checklist](INDEX.md#run-the-selected-combo) read-only. Leave files, dependencies and Git state unchanged. Return findings in chat.

1. **Required** [Scout](../skills/macros/scout/SKILL.md) — Define scope, expected behavior and risks. Trace entry points and identify evidence that could confirm or refute each concern.
2. **Optional** [Splitpush](../skills/macros/splitpush/SKILL.md) — Parallelize independent areas only with authority. Otherwise inspect locally. Keep all checks non-mutating.
3. **Required** [Replay](../skills/macros/replay/SKILL.md) — Validate findings against real callers or contracts even without a pending diff. Reconcile conflicts and remove duplicates.
4. **Required** [Checkpoint](../skills/macros/checkpoint/SKILL.md) — Verify locations, evidence, impact and coverage limits. Rank confirmed findings, separate hypotheses and suggest next steps. If nothing is confirmed, state what was checked and what remains unverified. Stop before remediation.
