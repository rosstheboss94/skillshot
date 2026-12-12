# Why the fix

Explain why the current behavior occurs and how a proposed fix or feature change would work so the user can make an informed decision.

## Preconditions

Use the active bug or feature and any details supplied with the invocation. Identify the observed behavior, the desired outcome and any pending choice that would materially affect behavior or scope.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| trace | Researcher | — | Use [How](../../../how/SKILL.md) to trace the current behavior from its normal entry point. Use [Why](../../../why/SKILL.md) when design intent matters. Cite the source, test or record that supports the explanation. |
| compare | Architect | trace | Explain what the proposed change would do, why it would address the cause or meet the feature goal, and what check would show it worked. For a choice the user needs to make, compare practical options and their consequences. Recommend one when the evidence supports it. |
| reply | Utility | compare | Give the findings to [Bro](../../../bro/SKILL.md) as the passage to simplify. In one plain-language reply, explain the current behavior first and the change second. Preserve evidence, trade-offs and uncertainty that affect the decision. End with a direct question if a choice still needs the user's input. |

## Recovery and boundaries

If evidence is missing, state what is known and give the smallest safe check that could resolve the gap. Ask for missing context when the explanation depends on it. If new evidence changes the diagnosis, revisit the comparison before asking for a decision. Keep the ability read-only and continue independent work already authorized in the parent task while the decision is pending. Follow the [execution boundaries](../boundaries.md) for implementation and external writes.

## Completion

Return one plain-language explanation with evidence for current behavior, the expected effects of each relevant option, a concrete verification check and any decision still needed.
