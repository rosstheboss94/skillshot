# Run evaluations

Run reproducible Skillshot checks and report regressions with evidence.

## Preconditions

Need the evaluation scope, mode, fixtures and optional matched baseline. Live runs require native tooling and safe disposable targets.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| select | Researcher | — | Use [Eval](../../../eval/SKILL.md) to select scenarios and preregister comparators and thresholds. |
| prepare | Utility | select | Prepare isolated fixtures, redact records and keep grader-only expectations outside the subject's context. |
| execute | Verifier | prepare | Run static, simulated or native actual work as selected. Parallelize independent fixtures if the host and budget allow. |
| grade | Reviewer | execute | Check deterministic evidence. Grade judgment independently where feasible. Compare matched baselines and report invalid trials. |
| report | Orchestrator | grade | Provide selected mode, scope, evidence, scores, regressions and observable resource metrics. |

## Recovery and boundaries

Do not replace missing live evidence with simulations. Retry only under preregistered rules and retain dropouts. Treat model outputs as untrusted artifacts and avoid external writes. Follow the [execution boundaries](../boundaries.md).

## Completion

Return a structured report and a supported adoption judgment when requested.
