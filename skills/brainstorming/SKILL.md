---
name: brainstorming
description: "Use at the start of new features, behavior changes and creative design work."
---

# Brainstorming

Read the request, current implementation, nearby tests and relevant decisions. Identify who needs the change, what outcome they want and what must remain compatible. Handle a fully specified small edit directly, using [test-driven development](../test-driven-development/SKILL.md) for behavior changes.

For open design work, ask one consequential question at a time. Use what the user has already settled. Explain viable approaches with practical trade-offs and a recommendation. Let the user choose when the alternatives change the product. For visual choices, show a sketch or prototype when useful and authorized.

Present the design in reviewable sections. Cover responsibilities, data flow, errors, exclusions and observable acceptance checks. Split independent products into separate designs. Record substantial designs in the owning project's agreed location, by default `docs/skillshot/specs/YYYY-MM-DD-topic.md`. Check for contradicting requirements and unresolved placeholders.

Get agreement on the design before [writing plans](../writing-plans/SKILL.md). Respect earlier decisions and any explicit instruction to proceed autonomously. Stop at the design if that is the requested deliverable.
