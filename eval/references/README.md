# Evaluation records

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
