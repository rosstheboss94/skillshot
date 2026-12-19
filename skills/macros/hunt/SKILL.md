---
name: hunt
description: "Use to investigate unexpected behavior, errors or failing tests and report the cause before any correction."
---

# Hunt

1. **Reproduce.** Keep the investigation read-only. Read the full error and first relevant stack frame. Record inputs, environment, frequency, expected result and actual result. Check recent changes. For an intermittent failure gather observations across runs.
2. **Locate the cause.** Trace the bad value back through callers. At each boundary compare the input with the output. Compare with a working case and list differences. For timing problems observe the awaited condition and event order.
3. **Test a hypothesis.** State one suspected cause and a prediction that distinguishes it from alternatives. Change one variable or run one targeted probe. If the result contradicts the prediction, revise the hypothesis. Repeated failed hypotheses call for revisiting the assumptions.
4. **Report the cause.** Give the reproduction, supporting evidence, affected code and uncertainty. If the cause is still unclear, identify the smallest discriminating next check. Leave code changes and regression tests to the caller.

If reproduction is blocked, identify the missing observation. Keep proposed explanations separate from confirmed causes.
