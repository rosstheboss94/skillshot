# Contributing skills and combos

Follow [Levelup](../../skills/abilities/levelup/SKILL.md). Give each skill a single source in `skills/<category>/<id>/SKILL.md` and a short command in the [skill catalog](../../skills/passives/using-skillshot/references/catalog.md). Register workflows combining multiple skills in the [combo index](../../combos/INDEX.md). Link references relatively and include any new resources in the npm package. Keep host specifics in the [installation guide](installation.md). Provide both shell and PowerShell wrappers for bundled commands with a shared Node.js implementation.

For a macro, use the same name for the folder, skill ID and chat command. For example, `skills/macros/hunt/SKILL.md` declares `name: hunt` and runs with `skillshot hunt`.

Write combo steps as a numbered checklist. Start each with `**Required**`, `**Conditional**` or `**Optional**` and link the skill. State the trigger for a conditional step. Define early stopping points. Implementation paths check isolation and capture a baseline before edits, then require Replay, Checkpoint and Endgame. Include a scenario that would catch a silent skip.

Add [scenarios](../../eval/references/scenarios.json) targeting `skill:<id>` or `combo:<id>`. Include observable required events, forbidden effects and only meaningful order constraints. Use disposable fixtures. Update the inventory assertions for changes in coverage.

```sh
sh scripts/validate.sh
node --test
sh eval/scripts/evaluate.sh simulated
sh scripts/verify_codex.sh
```

On Windows run the equivalent `.ps1` wrappers. Static checks examine the source. Simulated evaluation grades example event lists. Native discovery checks the loader. To assess actual behavior, run the prompt in a disposable workspace without the expected events, capture the output and changes, and score evidence with `evaluate.sh actual --scenario <id> --input <file>`. See the [record format](../../eval/references/README.md).

After checking the source, update your Home Repo installation with the [installer](installation.md).
