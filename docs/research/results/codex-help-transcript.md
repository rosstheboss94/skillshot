# Codex help smoke trial

Observed with Codex CLI 0.172.0 on Windows in a disposable project with the sample ledger fixture and the installed Skillshot copy. The invocation used an existing local Codex login, an ephemeral session, workspace-write sandboxing, and ignored user configuration.

```text
$skillshot-help which skill should I use to review this branch? Give an example invocation. I only want a recommendation.
```

## Catalog access

The agent attempted to run `Get-Content` for the installed catalog and playbook index. Codex returned `rejected: blocked by policy` in each case. No repository edits or completed review action appeared in the session output. An earlier read-only smoke with a narrower code-complexity prompt also returned a recommendation after a catalog read was rejected.

## Final output

The agent recommended `$skillshot-mode` for general review and `$deslop` for a cleanup-focused review, and gave this invocation:

```text
$skillshot-mode Review the current branch against origin/main for correctness, regressions, and missing test coverage. Report findings with file and line references. Do not edit files.
```

The agent disclosed blocked index access. Native usage reported 57,113 input tokens, including 51,584 cached input tokens, with 289 output tokens. These are whole-turn figures. Model and reasoning settings were unavailable in the captured output.
