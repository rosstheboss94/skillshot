# Model routing

Skillshot stores preferences separately from host configuration. The defaults are [bundled](defaults.toml). Use `~/.skillshot/models.toml` for user preferences and `<project>/.skillshot/models.toml` for trusted project preferences. Missing files are optional. Paths are explicit when using the validator. A project file takes precedence field by field. Changing a provider resets that role's prior fields. Changing a model clears its old fallback and effort override, restoring the bundled effort unless the same override supplies an effort. Report and ignore malformed preferences for the affected run.

| Role | Responsibility |
|---|---|
| Orchestrator | Coordinate and maintain execution state |
| Architect | Reason about designs and contracts |
| Implementer | Modify code and supporting artifacts |
| Reviewer | Challenge and review the result |
| Verifier | Exercise behavior and gather evidence |
| Researcher | Read the repository and scoped sources |
| Utility | Perform routine transformations |

Delegation and parallel execution are enabled by default where the host permits them. Set `execution.parallel = false` for sequential execution or `execution.delegation = false` to keep the workflow and its roles in the current agent. Disabling delegation turns off bundled parallel execution. An explicit `parallel = true` requires delegation. Role fields are optional `provider`, `model`, `effort`, `fallback` on that provider, and `complexity` of `any`, `routine` or `complex`. The orchestrator prefers `xhigh` effort and all other roles prefer `medium`. Copy [the sample](models.example.toml) and replace placeholders with native values. The structure rejects unknown keys. Use host credential storage.

Use `--list` to show the effective preferences as a Markdown table. Pass each existing preference file explicitly. The table includes `schema`, every execution flag, and each optional field for every role. `Unset` marks a field absent after merging. An unset complexity uses `any` for routing. Model IDs and effort values depend on the host. Provider and fallback require a model. Effort can apply to an inherited model.

`execution.npc` is a Boolean that defaults to `true`. See the shared [decision policy](../../skillshot-mode/SKILL.md#decision-policy).

```sh
sh skills/skillshot-setup/scripts/routing.sh --list --user ~/.skillshot/models.toml --project /project/.skillshot/models.toml
sh skills/skillshot-setup/scripts/routing.sh --project /project/.skillshot/models.toml
sh skills/skillshot-setup/scripts/routing.sh --role reviewer --complexity complex --capabilities /tmp/host-capabilities.json
```

On Windows, use `.\skills\skillshot-setup\scripts\routing.ps1` with the same flags. The command uses Node.js 22 or newer and bundles the [smol-toml 1.9.1 parser](https://github.com/squirrelchat/smol-toml/tree/v1.9.1) under its BSD-3-Clause license.

A capability snapshot records observed host facts. It accepts Boolean `delegation`, `parallel` and `isolated_review`, the active `provider`, the `current_model` ID and a `models` object keyed by available model ID, with arrays of accepted effort values. Use an empty list when the model supports no observed effort values. An isolated reviewer request falls back to a separate in-session pass if isolation is unavailable. An unavailable primary model falls back to a confirmed model on the same provider, then inherits. The resolver includes effort for a delegated role only when the snapshot confirms support for the selected or inherited model. Orchestrator steps use the session executing the workflow. Apply model and effort preferences for that session through supported native startup settings. Report only observed routing actions.

For a workflow step, pass its Role as `--role`, assess `--complexity` as `routine` or `complex`, and pass the existing preference files and observed snapshot. Apply per-run instructions at highest precedence within host and authorization limits. If the command is unavailable, apply the same rules to the available setup directly. A `current-agent` step runs in the workflow session, including when the first step is assigned to a newly launched workflow worker.

Apply the resolved provider, model and effort through the native worker controls that support them. Omit unsupported fields and record the fallback. For worker reuse, compare effective provider, model and effort along with the required isolation, including independent review. For inherited fields, compare confirmed values or a common native inheritance source with the same startup options. Resolve against the session supplying inherited settings when the launch moves between the parent and workflow worker. Check runtime metadata where available, and record submitted settings as unverified when the host confirms only dispatch. Reassess reuse if runtime evidence differs from the requested route.
