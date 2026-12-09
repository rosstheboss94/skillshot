---
name: deslop
description: "Review a branch or code scope for unnecessary complexity, inconsistent style and low-value generated code. Use for a code quality sweep; apply focused cleanup when requested."
---

# deslop

Find the diff base or named code scope and read nearby conventions and requirements. Look for duplicate paths, unused behavior, speculative options, avoidable layering, comments with no added fact, redundant checks in trusted paths, type escapes and superficial tests. Treat checks at trust boundaries and guards for legitimate states as contracts. Report findings with code locations, impact and a smaller change. For a cleanup request, verify intended behavior, make surgical edits, and rerun relevant behavior checks. Keep bug fixes separately scoped. Read [Subtract Before You Add](../skillshot-mode/references/principles/subtract-before-you-add.md) and [Minimize Reader Load](../skillshot-mode/references/principles/minimize-reader-load.md).
