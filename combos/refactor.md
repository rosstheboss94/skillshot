# Refactor

1. Use [Scout](../skills/macros/scout/SKILL.md) to identify the structural problem, callers and observable behavior to preserve. Separate any requested behavior change from the refactor.
2. Use [Gameplan](../skills/macros/gameplan/SKILL.md) to define small reversible steps and compatibility checks. For a plan-only request, stop here.
3. Use [Proving Grounds](../skills/macros/proving-grounds/SKILL.md) to establish a passing baseline for existing behavior. Add characterization tests where coverage is missing. Record pre-existing failures separately.
4. Use [Solo](../skills/macros/solo/SKILL.md) or authorized [Squad](../skills/macros/squad/SKILL.md) to restructure one boundary at a time. Rerun the baseline after each step. Investigate any difference before proceeding. Preserve the expected results.
5. Use [Replay](../skills/macros/replay/SKILL.md) to check for behavior drift and unrelated edits. Use [Checkpoint](../skills/macros/checkpoint/SKILL.md) to compare the final results with the baseline and report any untested contracts.
