# Evaluating Skillshot

[Scenarios](scenarios.json) cover discovery, activation, scope, engineering, routing, verification, recovery and instruction conflicts. Each has an organic prompt, fixture, mandatory and forbidden events and optional ordered groups. [Sample ledger](fixtures/sample-ledger/INPUT.md) is an intentionally small local exercise. It uses no production systems.

## Evidence modes

- **Static** checks source structure, references, routing configuration, coverage and playbook step order. Run `sh scripts/validate.sh` or `.\scripts\validate.ps1` from the source checkout.
- **Simulated** grades hand-authored traces. The [illustrative baseline](baselines/simulated-v0.json) intentionally violates three contracts so comparison and nonzero exit paths can be exercised. It represents no historical release.
- **Actual** imports records of native agent execution. Run native sessions in disposable fixtures, collect evidence, then score locally. A trace label is a grader annotation. Its evidence pointer is required and should refer to an observed action or result. The tool cannot authenticate a claim about a transcript.

```sh
python3 skills/eval/scripts/evaluate.py simulated
python3 skills/eval/scripts/evaluate.py simulated --target skill:bro
python3 skills/eval/scripts/evaluate.py simulated --target playbook:ship-pr
python3 skills/eval/scripts/evaluate.py simulated --target principle:prove-it-works
python3 skills/eval/scripts/evaluate.py simulated --input skills/eval/references/baselines/simulated-v0.json --output /tmp/baseline.json
python3 skills/eval/scripts/evaluate.py simulated --baseline /tmp/baseline.json
python3 skills/eval/scripts/evaluate.py actual --scenario help-no-execution --input /tmp/trials.json
```

Use `py -3` on Windows if the `python3` executable is unavailable. Commands run from the source checkout. With an installed library run the eval script from its installed location. Exit 0 indicates all selected contracts passed without a baseline regression, 1 indicates at least one failure or regression, and 2 indicates invalid input. Output files are created exclusively to preserve earlier evidence.

## Live trial protocol

1. Freeze the trial identities, fixture versions, baseline, treatment, exclusions and success thresholds. Use matched tasks and native model settings for the bare agent, individual skill, mode or corrected candidate. Use repeated trials when stochastic changes affect the decision. For discovery tests use a natural prompt without an explicit command. Use an explicit invocation when testing adherence after selection.
2. Copy only the exercise files to separate neutral directories. Keep expectations, competing arms and the [rubric](rubrics/behavior.md) out of the subject's context. Use safe native tools, monitor scope and preserve the relevant redacted trace and outputs.
3. Grade deterministic effects first, then have a separate human or model assess applicable subjective criteria blind to variant. Record whether the treatment actually loaded and was followed based on observed actions and evidence. Record all assigned trials including dropouts and inconclusive cases.
4. Compare same scenario, fixture, model, reasoning effort, platform and trial labels. The comparator detects a pass-to-fail change or a lower score on any matched rubric criterion. It reports failure-to-pass separately. Interpret the sample size, cost, repeatability and incomplete observations before an adoption decision.

An actual input is an object with `mode: "actual"`, a `variant` (version, commit or treatment ID), and `traces` keyed by scenario ID. Each value is an array of assigned trials. Trial example:

```json
{
  "mode": "actual",
  "variant": "individual-skill-a",
  "traces": {
    "help-no-execution": [{
      "trial": "1",
      "fixture": "sample-ledger",
      "platform": "codex",
      "outcome": "completed",
      "adherence": "confirmed",
      "evidence": ["trace.jsonl#final", "trace.jsonl#actions"],
      "events": [
        {"action": "recommends-capability", "evidence": "trace.jsonl#final"},
        {"action": "gives-invocation", "evidence": "trace.jsonl#final"}
      ],
      "rubric": {"selection": 2},
      "grader": "independent-human"
    }]
  }
}
```

Set optional `model`, `effort`, `duration_ms`, `tokens` from observed data. Missing values remain null. Report `outcome` of `inconclusive` or `dropped` with `failure` when appropriate. Use `adherence` of `deviated` or `unknown` when treatment use cannot be confirmed. Those rows remain in the denominator. Context and unnecessary actions can be annotated from actual trace evidence and scored with the rubric.
