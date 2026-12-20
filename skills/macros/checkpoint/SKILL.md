---
name: checkpoint
description: "Use before reporting a result as complete, fixed, passing or ready for integration."
---

# Checkpoint

Before a combo completion claim, reconcile the checklist up to the current step. Check every required step and triggered condition against evidence. Show reasons for conditional skips. Return to the earliest omission. If a required check is blocked, name it and limit the claim to verified results. For implementation, confirm Replay covers the final diff before handing off to Endgame. Report completion only after close-out.

For each claim name the observation that could disprove it. Choose a check at the delivery surface and run it against the current work. Read the full result, exit status, failures, skipped checks and scope. Confirm the tested revision or working tree still matches the deliverable.

| Claim | Minimum evidence |
|---|---|
| Regression fixed | Original failure reproduced and passing after the change |
| Suite passes | Fresh complete run of the named suite with no failures |
| Build works | Successful build and expected artifact |
| User journey works | Observed action and result at the relevant interface |
| Worker finished | Reviewed diff and independently checked acceptance criteria |

A later edit invalidates affected evidence. Repeat affected review and checks. For a failed or unavailable check, report the actual result, scope and remaining gap. Distinguish simulation, static checks and live observations. Include a compact Checkpoint result with the check, observed outcome and any limits. For read-only work, verify claims against the inspected sources within scope.
