# Feature development

Add behavior against an agreed outcome.

## Preconditions

Need the feature request and its observable acceptance criteria. Resolve ambiguity through existing consumers, fixtures or a reversible experiment.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| trace | Researcher | — | Find entry points, conventions, and constraints with [How](../../../how/SKILL.md). |
| design | Architect | trace | Use [Architect](../../../architect/SKILL.md) for material design decisions. Specify behavior, failure handling and verification. |
| build | Implementer | design | Implement in verifiable slices and cover the public behavior. |
| review | Reviewer | build | Review correctness, affected callers and trust boundaries. Use [Deslop](../../../deslop/SKILL.md) for diff quality. |
| verify | Verifier | review | Exercise the relevant public path, failure cases and regressions. |

## Recovery and boundaries

Parallelize disjoint investigations during trace. Keep shared edits with one owner. A failing check reopens the affected build or design step, invalidates downstream results and requires a rerun. Shipping actions require separate scope. Follow the [execution boundaries](../boundaries.md).

## Completion

Return the implementation, test evidence per criterion and any unresolved risk.
