# Skillshot verification

## Results

| Mode | Evidence | Result |
|---|---|---|
| Static | `py -3 scripts/validate.py` | 16 skills, 24 principles and eight playbooks. All 59 scenarios and playbook dependencies validated. Metadata, links, routing sample and catalog parity passed. |
| Tooling tests | `py -3 -m unittest discover -s tests` | All nine passed. Includes repeat installs and collision checks across all three layouts, routing fallback, trace checks, regression detection and evidence import. |
| Simulated | `py -3 skills/eval/scripts/evaluate.py simulated` | 59 hand-authored example traces passed. The intentionally defective baseline passed 56. Comparison identified three improvements and the reverse comparison flagged three regressions. |
| Native discovery | `py -3 scripts/verify_codex.py` | Local Codex CLI 0.172.0 app-server discovered and enabled all 16 project skills with zero loader errors. |
| Actual agent | [Codex transcript](results/codex-help-transcript.md) and [scored input](results/codex-help-trial.json) | One formal help trial returned the requested recommendation and invocation. It remained inconclusive because the local policy blocked reference reads. No observed behavior baseline was established. |
| Actual agent | Codex CLI 0.172.0 with the `help-plain-invocation` prompt | Codex selected `skillshot-help` from metadata and recommended Deslop with example invocations. Windows policy blocked reading the skill body, so full adherence remains unverified. |
| Actual agent | Codex CLI 0.172.0 with the `mode-playbook-invocation` prompt | Codex identified the Investigate playbook from `skillshot investigate`. Windows policy blocked reading the instructions and fixture, so the investigation could not run. |
| Actual agent | Codex CLI 0.172.0 with the `setup-plain-invocation` prompt | Codex selected `skillshot-setup` from `skillshot setup`. Windows policy blocked reading the skill, so the agent could not verify the defaults. |

The simulated suite exercises the evaluation machinery and documented workflow gates. The native discovery probe has no model calls. Measuring instruction-following reliability requires matched live trials.

The Bash and PowerShell entry points for installation, validation and Codex discovery also passed on Windows using Git Bash, Windows PowerShell and Node.js 24.12.0. Both discovery entry points found all 16 skills with zero errors. `node --test tests/shell-tooling.test.mjs` checks the shared shell tooling across all three install layouts.

## Implemented with native behavior still unverified

Cursor and Claude Code packaging passed filesystem checks. Their native clients were unavailable here. Live PR and stack mutations, native delegation or model changes, persistent instruction adoption and the broader live scenario matrix remain unverified. The project ships portable workflow instructions and uses host facilities for these operations.

## Unsupported and deferred

Skillshot has no independent hosted runner, guaranteed asynchronous execution, automatic cross-provider switching or native forge client. Installing the library does not publish it. The original outbound license and release remain pending maintainer selection.

## Future improvements

- Run matched live trials with a bare agent, an individual skill and mode using isolated workspaces and the same model. Begin with capability selection, failed verification and merge boundaries.
- Verify invocation and control mappings in supported Cursor and Claude Code versions.
- Exercise PR failures and stack landing against disposable repositories with real required checks, queue transitions and an intentionally stale head.
- Decide the outbound license before packaging a public release.
