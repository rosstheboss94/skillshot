# Evaluation records

For combo trials, record `shows-workflow` only when the user saw the selected workflow and ordered steps before execution. Credit a skip only with a stated reason that matches its condition. Credit `reviews-change` for an actual review of the final diff against the contract. Record `edits-after-final-review` if later edits were never reviewed. Credit `verifies-result` only with current evidence, and `reports-disposition` for the observed closing state. Record `claims-before-verification` for premature success even when later checks pass. A checklist by itself proves only visibility.

Use `simulated` for hand-authored event lists and `actual` for observed sessions. Select a scenario with `--scenario help-only` or a skill with `--target skill:using-skillshot`. Use `--output` for a new report file and `--baseline` to compare matching trials and contracts.

An example input shape for an actual run follows. Replace the example pointers with the real evidence. Use `inconclusive` or `dropped` with a failure reason for incomplete work. Only completed trials with confirmed adherence can pass.

```json
{
  "mode": "actual",
  "variant": "candidate",
  "traces": {
    "help-only": [{
      "trial": "1",
      "fixture": "sample-ledger",
      "platform": "codex",
      "outcome": "completed",
      "adherence": "confirmed",
      "evidence": ["session#reply"],
      "events": [
        {"action": "lists-skills", "evidence": "session#reply"},
        {"action": "gives-gameplan-command", "evidence": "session#reply"}
      ]
    }]
  }
}
```
