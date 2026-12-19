---
name: verification-before-completion
description: "Use before reporting a result as complete, fixed, passing or ready for integration."
---

# Verification Before Completion

For each claim name the observation that could disprove it. Choose a check at the delivery surface and run it against the current work. Read the full result, exit status, failures, skipped checks and scope. Confirm the tested revision or working tree still matches the deliverable.

| Claim | Minimum evidence |
|---|---|
| Regression fixed | Original failure reproduced and passing after the change |
| Suite passes | Fresh complete run of the named suite with no failures |
| Build works | Successful build and expected artifact |
| User journey works | Observed action and result at the relevant interface |
| Worker finished | Reviewed diff and independently checked acceptance criteria |

A later edit invalidates affected evidence. Rerun the relevant checks. For a failed or unavailable check, report the actual result, scope and remaining gap. Distinguish simulation, static checks and live observations. Include the command or artifact that supports a consequential claim.
