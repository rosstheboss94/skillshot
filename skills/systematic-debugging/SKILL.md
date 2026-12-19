---
name: systematic-debugging
description: "Use for bugs, unexpected results, build errors or failing tests before recommending a fix."
---

# Systematic Debugging

1. **Reproduce.** Read the full error and first relevant stack frame. Record inputs, environment, frequency, expected result and actual result. Check recent changes. For an intermittent failure gather observations across runs.
2. **Locate the cause.** Trace the bad value back through callers. At each boundary compare the input with the output. Compare with a working case and list differences. For timing problems observe the awaited condition and event order.
3. **Test a hypothesis.** State one suspected cause and a prediction that distinguishes it from alternatives. Change one variable or run one targeted probe. If the result contradicts the prediction, revise the hypothesis. Repeated failed fixes call for revisiting the interaction or design.
4. **Verify the fix.** For investigation only, report evidence, uncertainty and the smallest discriminating next check. When a fix is requested, reproduce the failure with a [regression test](../test-driven-development/SKILL.md), correct the cause and [verify](../verification-before-completion/SKILL.md) the original path and related behavior.

If reproduction is blocked, identify the missing observation. Keep proposed explanations separate from confirmed causes.
