# Model routing

Skillshot stores preferences separately from host configuration. The defaults are [bundled](defaults.toml). Use `~/.skillshot/models.toml` for user preferences and `<project>/.skillshot/models.toml` for trusted project preferences. Missing files are optional. Paths are explicit when using the validator. A project file takes precedence field by field. Changing a provider resets that role's prior fields, and changing a model clears its old fallback and effort. A malformed file should be reported and ignored for the affected run rather than granting permission or silently using a conflicting selection.

| Role | Responsibility |
|---|---|
| Orchestrator | Coordinate and maintain execution state |
| Architect | Reason about designs and contracts |
| Implementer | Modify code and supporting artifacts |
| Reviewer | Challenge and review the result |
| Verifier | Exercise behavior and gather evidence |
| Researcher | Read the repository and scoped sources |
| Utility | Perform routine transformations |

Delegation is enabled by default. Assign focused tasks to subagents when the host permits it and the work benefits. Parallel execution requires an opt-in. Set `execution.delegation = false` to run all roles in the current agent. Set `execution.delegation`, `parallel` and `independent_review` to booleans. Role fields are optional `provider`, `model`, `effort`, `fallback` on that provider, and `complexity` of `any`, `routine` or `complex`. Copy [the sample](models.example.toml) and replace placeholders with native values. The structure rejects unknown keys. Use host credential storage.

```sh
python3 skills/skillshot-setup/scripts/routing.py --project /project/.skillshot/models.toml
python3 skills/skillshot-setup/scripts/routing.py --role reviewer --complexity complex --capabilities /tmp/host-capabilities.json
```

A capability snapshot records observed host facts. It accepts Boolean `delegation`, `parallel` and `isolated_review`, the active `provider` and a `models` object keyed by available model ID, with arrays of accepted effort values. Use an empty list when the model supports no observed effort values. Paths and model IDs are preferences or data only. The resolver does not change sessions, call providers or discover credentials. An isolated reviewer request falls back to a separate in-session pass if isolation is unavailable. Unavailable primary model falls back to a confirmed model on the same provider, then inherits. An unsupported effort is omitted. Orchestrator stays in the current session. Apply an orchestrator model choice through native startup settings before starting a session if supported. Report only observed routing actions.
