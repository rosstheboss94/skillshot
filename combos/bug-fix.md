# Bug fix

1. Use [Hunt](../skills/macros/hunt/SKILL.md) to reproduce the symptom, trace its cause and compare it with the expected behavior. For an investigation, report the evidence and stop. If the cause is uncertain or the behavior is intentional, explain the gap before changing anything.
2. For a requested correction, use [Proving Grounds](../skills/macros/proving-grounds/SKILL.md) to capture the original failure in a regression test. Confirm it fails for the identified reason. If automation is unavailable, record a repeatable reproduction.
3. Use [Solo](../skills/macros/solo/SKILL.md) to implement the smallest correction and rerun the regression. Return to diagnosis if the result contradicts the hypothesis.
4. Use [Checkpoint](../skills/macros/checkpoint/SKILL.md) to verify the original case, neighboring behavior and affected integrations. Report the cause, fix, evidence and any remaining uncertainty.
