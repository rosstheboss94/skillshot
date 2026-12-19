---
name: writing-skills
description: "Use when adding, revising or testing a reusable Skillshot skill or ability."
---

# Writing Skills

Treat the ability as a behavior change. Identify the recurring decision, its trigger and an adjacent request that should take a different path.

1. Establish a baseline with a realistic prompt and fixture before adding guidance. Capture the missed decision or incorrect action. Use authorized independent sessions where available.
2. For a single capability create `skills/<id>/SKILL.md` with a lowercase hyphenated ID, matching name and double-quoted trigger description. Add a short command to the [catalog](../using-skillshot/references/abilities.md). For a workflow compose existing skills in `abilities/<id>.md` and register it in `abilities/INDEX.md`. Include checks, recovery, boundaries and handoffs.
3. Update the source scenario suite. Include a normal prompt and a counterexample revealing likely overreach. Avoid duplicating instructions in the catalog.
4. Re-run the cases, inspect what the agent actually did and simplify. Check discovery, links and packaged files. Report simulated and observed results separately. Publish only in the requested scope.

If source is unavailable, deliver a draft and concrete trial prompts. Preserve local installations unless an update was requested.
