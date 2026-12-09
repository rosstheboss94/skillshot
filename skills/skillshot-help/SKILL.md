---
name: skillshot-help
description: "Use when a message starts with 'skillshot help' or asks which Skillshot skill, principle or playbook to use. Recommend capabilities and explain invocation. Execute a recommendation only when explicitly requested."
---

# skillshot-help

When the message starts with `skillshot help`, use the rest of that message as the help question. If there is no question, give a short list of ways to find skills, principles and playbooks, with an example.

Read the [skill catalog](../skillshot-mode/references/catalog.md), [playbook index](../skillshot-mode/references/playbooks/INDEX.md) or [principle index](../skillshot-mode/references/principles/INDEX.md) as the question warrants. If a read fails or a sibling is missing, use visible skill metadata and identify any coverage gap. Check native availability if it affects the recommendation.
Name the best match, why it fits, what it needs and what it returns. For setup, show `skillshot setup`. For a playbook, show `skillshot <playbook>` with its ID. For other skills, give an explicit invocation in the user's host syntax. For a branch review, distinguish general correctness review in mode from branch-focused code cleanup in Deslop. If ambiguous, offer the minimal distinction needed to choose. Recommendations and example commands have no execution side effects.
