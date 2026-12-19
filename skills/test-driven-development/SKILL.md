---
name: test-driven-development
description: "Use before changing production behavior, implementing features or correcting defects."
---

# Test Driven Development

## Red

Pick one observable behavior and exercise it through a real caller. Write the smallest test that describes the desired result. For a bug use the original reproduction. Run that test alone and inspect the failure. Fix setup errors first. If it passes, find out what the test missed or whether the behavior already exists.

## Green

Make the smallest production change that satisfies the example. Run the same test and relevant neighbors. Fix the implementation if the contract is correct. Keep external dependencies controlled and prefer real domain behavior over mock-call assertions.

## Refactor

With tests passing, remove duplication or improve names without adding behavior. Rerun the checks after each step. Repeat the cycle for the next case, including relevant failure and boundary cases.

If implementation started early, isolate your own change and demonstrate that the test catches the original behavior. Preserve others' edits. If automated reproduction is unavailable, document the gap and use the closest repeatable before-and-after check. Report the evidence accurately.
