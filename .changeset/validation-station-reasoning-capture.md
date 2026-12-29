---
"@uipath/ui-widgets-validation-station": minor
---

Add `buildFieldReasoning` and `buildReasoning`, which turn a saved Document Understanding result into the `reasoning` object a task writes.

For each single-valued field whose value changed, `buildFieldReasoning` returns the proposed value, the final value, and the tags and rationale the reviewer left in the field's Validator Notes. `buildReasoning` combines those with a decision and reasons and drops empty parts. The widget itself is unchanged.
