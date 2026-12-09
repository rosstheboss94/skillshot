# Land a pull request stack

Land a verified authorized dependency chain bottom-up and confirm final repository state.

## Preconditions

Need repository, intended target, PR or branch identities, approved merge scope and available forge capabilities.

## Steps

| Step | Role | Needs | Action |
|---|---|---|---|
| discover | Researcher | — | Use PR bases, heads and ancestry to derive parent relations. Check unknown parents, forks, duplicates and cycles. Confirm a merge order. |
| verify | Verifier | discover | Independently verify relevant changes, reviews and checks against the intended head and base. Find the contiguous verified prefix. |
| land | Orchestrator | verify | For the next eligible PR, re-read base, head, approval and gates. Use expected-head protection where available. Merge or queue only within authorized scope. |
| reconcile | Implementer | land | Confirm merged versus queued. Re-read dependent branches and determine whether the child needs an authorized retarget or update. Refresh evidence and repeat verify through reconcile for the next child. |
| confirm | Verifier | reconcile | Read forge state and target ancestry or resulting commits for the whole intended stack. |

## Recovery and boundaries

Independent read-only verification may run in parallel. Remote writes and merges are sequential. Stop at an ambiguous edge, unverified lower PR, failing gate, changed patch or unauthorized rewrite. Use matching-surface evidence for the new base and head before proceeding. A queue acknowledgement leaves the PR pending. Keep branch protection and review requirements in force. Follow the [execution boundaries](../boundaries.md).

## Completion

Return ordered PRs and resulting SHAs, evidence per landed change and exact state of any unlanded PR.
