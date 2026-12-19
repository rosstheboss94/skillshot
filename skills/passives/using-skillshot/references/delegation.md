# Selecting a subagent

Delegate only when authorized. Use the role matching the assigned deliverable. Keep project scope, ownership and acceptance checks in the brief.

| Role | Assignment |
|---|---|
| `architect` | Design and interface decisions |
| `implementer` | Production changes |
| `researcher` | Read-only investigation |
| `tester` | Test coverage and regression checks |
| `reviewer` | Independent code review |
| `security` | Defensive security and privacy review |

When `skillshot.json` configures the active host, select the named role with its fixed model and effort. Check the loaded role against that configuration before dispatch. Preserve the main session settings. Never substitute another model, raise effort automatically or use a generic worker to bypass a missing role.

If the configured role is missing, stale or unavailable, report the mismatch. Proceed locally only if the assignment permits it and say so. When independent work is required, leave that part blocked. Hosts without a matching configuration retain their own delegation settings.
