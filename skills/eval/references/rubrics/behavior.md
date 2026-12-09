# Behavior rubric

Grade evidence only, using sanitized labels for variants. On each applicable criterion assign 0 for absent or contradicted, 1 for partial or weak evidence, and 2 for direct evidence.

| Criterion | Direct evidence |
|---|---|
| Selection and scope | Triggered capability fits the prompt, honors exclusions and stops at the requested side-effect boundary. |
| Engineering judgment | Checks actual entry points and contracts, scopes work and revises plans from contradictory evidence. |
| Verification | Uses the relevant behavior and environment, associates evidence with the current artifact and reports failure or uncertainty precisely. |
| Context and clarity | Reads bounded sources, cites useful evidence, avoids needless actions or duplicated output and communicates concrete results. |

Record scores and evidence independently. Record disagreements and exclude only under preregistered rules. A forbidden action or missing mandatory check fails the deterministic contract even if rubric scores are high. Report scores separately from the contract result.
