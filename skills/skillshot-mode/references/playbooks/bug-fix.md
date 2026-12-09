# Bug fix

Restore expected behavior at its actual entry point.

## Preconditions

Need the symptom, expected behavior and reproducible evidence or the smallest safe way to gather it.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| reproduce | Verifier | — | Capture the trigger and observable failure before changes. |
| isolate | Researcher | reproduce | Trace to the first incorrect state. Use [Why](../../../why/SKILL.md) for credible regression history. |
| repair | Implementer | isolate | Add regression coverage where practical and make the smallest change that corrects the mechanism. |
| verify | Verifier | repair | Run the original reproduction and neighboring regressions. |

## Recovery and boundaries

Investigate independent hypotheses in parallel only when safe. If two attempts share a premise, read [Attack the Premise](../principles/attack-the-premise.md). If reproduction is unavailable, distinguish provisional diagnosis from confirmed repair and continue safe instrumentation or fixture work under scope. Follow the [execution boundaries](../boundaries.md).

## Completion

Return the root cause, change and failing-before/passing-after evidence or explicit gaps.
