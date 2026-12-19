# Audit

Keep the review read-only. Leave code, configuration, dependencies and Git state unchanged. Return findings in chat.

1. Use [Scout](../skills/macros/scout/SKILL.md) to define the requested area, expected behavior and risks. Trace the relevant entry points and identify evidence that would confirm or refute each concern.
2. For independent areas use [Splitpush](../skills/macros/splitpush/SKILL.md) with the same read-only limits. Inspect locally when delegation is unavailable or the areas share state. Limit checks to non-mutating operations.
3. Use [Replay](../skills/macros/replay/SKILL.md) to validate each finding against a real caller or contract. Reconcile conflicting observations and remove duplicates. Review the requested code even if there is no pending diff.
4. Rank confirmed findings by impact. Include file locations, evidence, consequences and suggested next steps. Separate hypotheses and coverage gaps. If nothing is confirmed, state what was checked and what remains unverified. Stop before remediation.
