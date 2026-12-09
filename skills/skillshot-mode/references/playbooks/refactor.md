# Refactoring

Reduce complexity while preserving observable behavior.

## Preconditions

Need a bounded structural goal and the behavior contract. Identify affected consumers.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| pin | Verifier | — | Capture behavior and representative inputs at the normal boundary before moving code. |
| simplify | Architect | pin | Use [Deslop](../../../deslop/SKILL.md) and [Architect](../../../architect/SKILL.md) as needed to define a simpler target. |
| migrate | Implementer | simplify | Move in checkable units. Migrate callers and retire obsolete internal paths after checking usage. |
| compare | Verifier | migrate | Compare baseline and new behavior, compatibility and the promised readability or complexity change. |

## Recovery and boundaries

Read call sites independently when useful. Serialize shared edits. If semantics drift, isolate and fix the slice, or split an authorized behavior change into a separate feature or bug fix. Follow the [execution boundaries](../boundaries.md).

## Completion

Return the structural changes and behavior-preservation evidence.
