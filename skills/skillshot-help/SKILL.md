---
name: skillshot-help
description: "Use when a message starts with 'skillshot help' or asks which Skillshot skill, principle or ability to use. Recommend capabilities and explain invocation. Execute a recommendation only when explicitly requested."
---

# skillshot-help

When the message starts with `skillshot help`, use the rest of that message as the help question. If there is no question, give a short list of ways to find skills, principles and abilities, with an example.

Read the [skill catalog](../skillshot-mode/references/catalog.md), [ability index](../skillshot-mode/references/abilities/INDEX.md) or [principle index](../skillshot-mode/references/principles/INDEX.md) as the question warrants. If a read fails or a sibling is missing, use visible skill metadata and identify any coverage gap. Check native availability if it affects the recommendation.
Name the best match, why it fits, what it needs and what it returns. For setup, show `skillshot setup`. For an ability, show `skillshot <ability>` with its ID. For other skills, give an explicit invocation in the user's host syntax. For a branch review, distinguish general correctness review in mode from branch-focused code cleanup in Deslop. If ambiguous, offer the minimal distinction needed to choose.

For a project ability recommendation, check [saved custom abilities](../skillshot-mode/references/custom-abilities.md) alongside the built-ins. When the request identifies a reusable project workflow and existing abilities do not fit, use [Level up](../levelup/SKILL.md) to save the new recommendation and report its invocation. Run a recommended workflow only when explicitly requested.
