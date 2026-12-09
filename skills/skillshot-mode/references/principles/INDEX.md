# Engineering principles

Start with the requested outcome, stay within authority, keep changes proportionate and verify behavior with observable evidence. Platform and security requirements govern all work. Within them, follow explicit user instructions, then applicable project instructions and contracts. Local workflow guidance and principle preferences resolve remaining decisions. Preserve the higher-priority constraint and record material trade-offs when guidance conflicts.

Use a principle by name, for example `$skillshot-mode apply Attack the Premise to this failed test`. Open only the leaf needed for the next decision. Cite the decision it changed where that helps explain the outcome. See [upstream notices](../UPSTREAM-NOTICES.md).

- [Laziness Protocol](laziness-protocol.md) · Reduce a proposed change to the smallest one that satisfies the tested contract.
- [Foundational Thinking](foundational-thinking.md) · Name the domain shapes, ownership and dependencies before writing substantial logic.
- [Redesign from First Principles](redesign-from-first-principles.md) · Fit a new requirement into the cleanest coherent design and compare the migration cost against extending the existing one.
- [Attack the Premise](attack-the-premise.md) · When multiple attempts fail the same gate, find the assumption they share and design a check that could disprove it.
- [Subtract Before You Add](subtract-before-you-add.md) · Remove proven obsolete paths before extending the affected design.
- [Minimize Reader Load](minimize-reader-load.md) · Reduce hidden state, divergent names and delegation through layers with little responsibility.
- [Outcome-Oriented Execution](outcome-oriented-execution.md) · Choose steps by the agreed outcome and replan when evidence changes dependencies.
- [Experience First](experience-first.md) · Compare changes through the actual user journey.
- [Exhaust the Design Space](exhaust-the-design-space.md) · Compare credible options and prototype uncertain choices when the expected value justifies the work.
- [Build the Lever](build-the-lever.md) · Automate repeated operations or evidence collection when reproducibility outweighs ongoing upkeep.
- [Model the Domain](model-the-domain.md) · Make repeated invariants explicit in the domain representation.
- [Boundary Discipline](boundary-discipline.md) · Parse and validate untrusted inputs at the entry boundary and enforce external output contracts.
- [Type System Discipline](type-system-discipline.md) · Represent valid states with types or validated schemas and handle variants exhaustively.
- [Make Operations Idempotent](make-operations-idempotent.md) · Use stable identity and observed postconditions to make retries converge after partial failure.
- [Migrate Callers Then Delete Legacy APIs](migrate-callers-then-delete-legacy-apis.md) · Inventory callers, migrate them with evidence and remove the old path when its compatibility obligation ends.
- [Separate Before Serializing Shared State](separate-before-serializing-shared-state.md) · Isolate mutable state by default and coordinate only where a real invariant spans writers.
- [Prove It Works](prove-it-works.md) · Exercise the delivery surface and record its observable result for the current artifact.
- [Fix Root Causes](fix-root-causes.md) · Find the first incorrect state or decision and correct its source.
- [Sequence Work into Verifiable Units](sequence-work-into-verifiable-units.md) · Order coherent increments by dependency and give each a meaningful check.
- [Test Behavior, Not Implementation](test-behavior-not-implementation.md) · Assert a stable effect at a boundary that callers rely on.
- [Explain the Number](explain-the-number.md) · Report what was measured, its baseline, units, conditions and relevant uncertainty.
- [Guard the Context Window](guard-the-context-window.md) · Read relevant excerpts, summarize source evidence with references and avoid duplicating context.
- [Never Block on the Human](never-block-on-the-human.md) · Proceed with authorized reversible work and isolate decisions that genuinely need authority.
- [Encode Lessons in Structure](encode-lessons-in-structure.md) · Address repeated mistakes at their narrowest durable cause and verify regression resistance.
