---
name: replay
description: "Use to review existing code or a proposed change against requirements and identify risks."
---

# Replay

For implementation combos, review the actual final change even for one line. A project review can supply evidence. Check its coverage against the requirements and fill any gaps. Record the scope and conclusion, including when no issues are found. Lint and CI results alone do not constitute a review.

Establish the requirements, base and current revision. Include working-tree and new files when relevant. For authorized independent review, follow [role selection](../../passives/using-skillshot/references/delegation.md). Give the reviewer a focused brief with acceptance criteria, exact diff range, relevant tests and known risks. Request findings with file locations, user impact and a way to reproduce each issue. If independent review is optional and unavailable, conduct a separate self-review and label it accurately.

Check compliance first. Match each requirement to behavior and flag missing or extra scope. Then check correctness, failure modes, compatibility, maintainability and test coverage. For whole-branch review follow a real caller across task boundaries.

Report blockers, important risks and minor findings in impact order with supporting locations and evidence. Record unresolved risks and what was actually examined. Return findings to the caller. Keep review read-only and leave corrections to a separately requested task or the enclosing implementation workflow.
