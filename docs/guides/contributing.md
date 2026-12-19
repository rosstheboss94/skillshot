# Contributing skills and abilities

Follow [Writing Skills](../../skills/writing-skills/SKILL.md). Give each skill a single source in `skills/<id>/SKILL.md` and a short command in the [skill catalog](../../skills/using-skillshot/references/abilities.md). Register workflows combining multiple skills in the [ability index](../../abilities/INDEX.md). Link references relatively and include any new resources in the npm package. Keep host specifics in the [installation guide](installation.md). Provide both shell and PowerShell wrappers for bundled commands with a shared Node.js implementation.

Add [scenarios](../../skills/eval/references/scenarios.json) targeting `skill:<id>` or `ability:<id>`. Include observable required events, forbidden effects and only meaningful order constraints. Use disposable fixtures. Update the inventory assertions for changes in coverage.

```sh
sh scripts/validate.sh
node --test
sh skills/eval/scripts/evaluate.sh simulated
sh scripts/verify_codex.sh
```

On Windows run the equivalent `.ps1` wrappers. Static checks examine the source. Simulated evaluation grades example event lists. Native discovery checks the loader. To assess actual behavior, run the prompt in a disposable workspace without the expected events, capture the output and changes, and score evidence with `evaluate.sh actual --scenario <id> --input <file>`. See the [record format](../../skills/eval/references/README.md).

After checking the source, update your Home Repo installation with the [installer](installation.md).
