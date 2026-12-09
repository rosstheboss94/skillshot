---
name: correct
description: "Turn a demonstrated agent mistake into a small, scoped, reviewable correction with regression evidence. Use for a reproducible instruction or engineering failure with durable impact."
---

# correct

Capture a redacted example, expected behavior and actual consequence. Reproduce the failure or label the cause provisional. Read existing policy and decide whether the cause is temporary, project-wide, personal, platform-specific or shared. Check for conflicting or duplicate guidance. Consider structural fixes, tooling and tests before new prose. Read the [improvement guide](../skillshot-mode/references/improvement.md).
Draft the smallest reversible change and pair the failure case with an unaffected negative control. Use [Eval](../eval/SKILL.md) to compare against baseline. A proposal is read-only. Apply authorized changes to version-controlled source and keep adoption separate from execution. Submit evidence, review status and rollback instructions, including any regressions.
