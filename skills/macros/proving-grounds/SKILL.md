---
name: proving-grounds
description: "Use to test behavior before implementing features, correcting defects or refactoring existing code."
---

# Proving Grounds

Include configuration, infrastructure and CI changes. Without a test framework, run a repeatable check before editing, then repeat it afterward. For example, assert the effective configuration value or inspect an authorized local plan for the intended resource change. Record the expected and observed difference. Formatting and syntax checks alone cannot demonstrate behavior. Avoid live changes to obtain evidence.

For a behavior-preserving refactor, capture current behavior in passing tests before restructuring. Keep those expectations fixed and rerun after each step. Use the following red-green cycle for new or corrected behavior.

## Red

Pick one observable behavior and exercise it through a real caller. Write the smallest test that describes the desired result. For a bug use the original reproduction. Run that test alone and inspect the failure. Fix setup errors first. If it passes, find out what the test missed or whether the behavior already exists.

## Green

Make the smallest production change that satisfies the example. Run the same test and relevant neighbors. Fix the implementation if the contract is correct. Keep external dependencies controlled and prefer real domain behavior over mock-call assertions.

## Refactor

With tests passing, remove duplication or improve names without adding behavior. Rerun the checks after each step. Repeat the cycle for the next case, including relevant failure and boundary cases.

If implementation started early, isolate your own change and demonstrate that the check catches the original behavior. Preserve others' edits. If automation is unavailable, use the closest repeatable manual check. When no safe comparison is possible, mark the check blocked and state what remains unverified.
