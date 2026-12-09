---
name: integrate
description: "Connect functionality to an established system using existing extension points and verifying compatibility end to end. Use when the integration contract or migration is central."
---

# integrate

Identify the capability, existing patterns, extension points, consumers, ownership and real entry points. Trace inputs, outputs, failures and compatibility expectations. For material boundary changes, use [Architect](../architect/SKILL.md). Fit the implementation into the existing integration path. Plan caller and persisted-data migration, partial failure, rollback and retirement. Preserve legacy consumers that still require support. Run representative interactions through normal entry points, including a failure and existing consumers where practical. Report files, compatibility evidence and residual risks. External migrations and publishing require authority. See [Migrate Callers Then Delete Legacy APIs](../skillshot-mode/references/principles/migrate-callers-then-delete-legacy-apis.md).
