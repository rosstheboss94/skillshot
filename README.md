# Skillshot — Precision engineering for AI agents.

An agent-agnostic engineering skills library that enables AI coding agents to architect, implement, verify, deliver, and continuously improve software through composable skills, engineering principles, and goal-driven abilities.

**Intentional execution. Verifiable outcomes. Continuous improvement.**

Install the shared Agent Skills into your platform's native discovery location, then invoke one directly or type `skillshot <ability>` in agent chat to coordinate a task. Model preferences are optional. The host retains control of model selection, tools, credentials and approvals. [Installation and configuration](docs/guides/installation.md) · [Platform compatibility](docs/guides/platforms.md).

```text
skillshot setup
skillshot help which skill should I use to review this branch?
skillshot feature implement this feature and verify it works
skillshot levelup create an ability for our recurring release checks
$bro
$how explain how this pipeline works
$why was this architecture chosen?
$teach explain how this component works
$recall our previous architectural decisions
$architect design a solution for this requirement
$integrate this feature into the existing system
$deslop review this implementation
$unslop improve this implementation
skillshot ship-pr open the PR and babysit it
skillshot land-stack land the verified stack
$automate-me
$reflect
$correct
$eval
skillshot evaluate
```

Type `skillshot setup` or `skillshot help` in agent chat. To invoke a skill explicitly, use its native name with `$` in Codex or `/` in Cursor and Claude Code, for example `$skillshot-setup` or `/skillshot-setup`. To apply a principle, name it in the request, such as `skillshot feature apply Prove It Works to this import`.

## Explore the library

- [Skill catalog](skills/skillshot-mode/references/catalog.md), [engineering principles](skills/skillshot-mode/references/principles/INDEX.md) and [abilities](skills/skillshot-mode/references/abilities/INDEX.md)
- [Architecture](docs/architecture/README.md) and [decision records](docs/decisions/README.md)
- [Evaluation workflow](skills/eval/references/README.md) and [verification results](docs/research/verification.md)
- [Contributing](docs/guides/contributing.md) and [controlled improvement](skills/skillshot-mode/references/improvement.md)
- [Security and authorization](skills/skillshot-mode/references/boundaries.md)
- [PStack research](docs/research/pstack-analysis.md) and [upstream notices](NOTICE)

The maintainer's outbound license selection for original Skillshot work is pending. Upstream MIT notices are included with the source and installed references.
