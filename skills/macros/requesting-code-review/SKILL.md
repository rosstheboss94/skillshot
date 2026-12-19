---
name: requesting-code-review
description: "Use at a task boundary, after a substantial implementation or before integrating a branch."
---

# Requesting Code Review

Establish the requirements, base and current revision. Include working-tree and new files when relevant. Give an authorized independent reviewer a focused brief with the acceptance criteria, exact diff range, relevant tests and known risks. Request findings with file locations, user impact and a way to reproduce each issue. When external review is unavailable, conduct a separate self-review and label it accurately.

Check compliance first. Match each requirement to behavior and flag missing or extra scope. Then check correctness, failure modes, compatibility, maintainability and test coverage. For whole-branch review follow a real caller across task boundaries.

Report blockers, important risks and minor findings in impact order. Resolve blockers before moving on. Apply [review feedback](../receiving-code-review/SKILL.md), recheck changed paths and request re-review for material fixes. Record unresolved risks and what was actually examined.
