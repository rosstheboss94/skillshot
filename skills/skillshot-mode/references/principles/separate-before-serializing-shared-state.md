# Separate Before Serializing Shared State

Isolate mutable state by default and coordinate only where a real invariant spans writers.

## Example

Give parallel editors separate worktrees and serialize integration into the target branch.
