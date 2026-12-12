# Abilities

Choose the workflow by its requested outcome. Step dependencies indicate when evidence is available. Repeat or narrow a phase if its inputs change. The last step supplies evidence for the completion criteria.

Type `skillshot` followed by an ability ID or its title and any task details. For example, `skillshot investigate how this pipeline works`.

- `feature` · [Feature development](feature.md). Add behavior against an agreed outcome.
- `bug-fix` · [Bug fix](bug-fix.md). Restore expected behavior at its actual entry point.
- `why-the-fix` · [Why the fix](why-the-fix.md). Explain current behavior and a proposed change in plain language when a bug or feature needs a decision.
- `refactor` · [Refactoring](refactor.md). Reduce complexity while preserving observable behavior.
- `investigate` · [Codebase investigation](investigate.md). Explain a bounded system or decision using verifiable evidence.
- `integration` · [Integration](integration.md). Connect a capability through the established system and prove compatibility.
- `ship-pr` · [Open and babysit a pull request](ship-pr.md). Prepare a clean PR and drive it to the authorized stopping point.
- `land-stack` · [Land a pull request stack](land-stack.md). Land a verified authorized dependency chain bottom-up and confirm final repository state.
- `evaluate` · [Run evaluations](evaluate.md). Run reproducible Skillshot checks and report regressions with evidence.
