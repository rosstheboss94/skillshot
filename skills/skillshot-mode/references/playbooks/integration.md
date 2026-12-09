# Integration

Connect a capability through the established system and prove compatibility.

## Preconditions

Need the capability, host system, consumer expectations and environment constraints.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| contract | Researcher | — | Use [Integrate](../../../integrate/SKILL.md) to identify extension points, consumers and contracts. |
| design | Architect | contract | Define failure behavior, migration, retirement and rollback. Use [Architect](../../../architect/SKILL.md) for material boundaries. |
| wire | Implementer | design | Connect through native interfaces. Migrate consumers and remove obsolete paths once compatible. |
| exercise | Verifier | wire | Run representative end-to-end success and failure, old data and current consumer checks. |

## Recovery and boundaries

Independent consumer discovery can run in parallel. A broken contract stops dependent migration. Preserve a compatible path while its real obligation remains. External migrations need their own authority. Follow the [execution boundaries](../boundaries.md).

## Completion

Return integration and migration evidence with known compatibility gaps.
