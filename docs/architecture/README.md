# Skillshot architecture

Native platforms discover the folders in `skills/`. Each skill has a compact YAML discovery header and a Markdown body. Install the sibling folders together for composition. The mode skill owns the shared principle and ability catalogs and core execution boundaries. The setup skill carries routing references and configuration tools. Eval carries the scenarios, rubric, fixtures and local runner. Native clients can load any leaf skill directly.

A mode run records the objective, acceptance criteria, selected workflow, authority and evidence. It loads one recipe at a time and invokes only the skills and principles needed for the current step. Each workflow declares step IDs, role and dependencies in a readable table. The workflow owner tracks dependencies and integrates results when a step runs in a separate session. A platform's task list or an authorized local checkpoint holds compact state for longer runs. There is no generated permanent memory.

Configuration is optional. The bundled defaults are applied first, then user configuration, then trusted project configuration. Per-run instructions take precedence within platform and authorization limits. [Skillshot mode](../../skills/skillshot-mode/SKILL.md) owns workflow dispatch and fallback. A preference cannot enable a disabled tool or grant rights.

Static validation checks the repository contract. The evaluation runner separately scores modeled traces and imported observed traces. Keep proof tied to acceptance criteria, fixture state, actual environment and exact revision where available.

## Acceptance evidence

| Deliverable | Evidence required |
|---|---|
| Skills and catalogs | Metadata, exact directory parity, resolved references, concise bodies and case coverage |
| Abilities | Resolved skills and roles, dependency ordering, simulated success and adverse paths |
| Configuration | Strict parsing, precedence, capability fallback and sample validation |
| Packaging | Isolated copies for all adapters, collision handling and native Codex discovery |
| Improvement cycle | Scoped correction, controlled adoption and positive and negative cases |
| Reporting | Separate static, simulated and live evidence with limitations and license status |

See [decisions](../decisions/README.md), [implementation plan](implementation-plan.md) and [PStack research](../research/pstack-analysis.md).
