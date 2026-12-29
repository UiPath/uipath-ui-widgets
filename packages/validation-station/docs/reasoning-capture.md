# Capturing why a reviewer corrected a value

A document task records, for each field the reviewer corrects, the proposed value, the final value, and optionally the tags and a rationale. Validation Station collects the tags and the rationale in its own fields panel, through Validator Notes. This package reads them back from the saved result.

## Turn it on in the taxonomy

Set these on the field in the taxonomy. They need a version of `@uipath/du-validation-station-wc` that supports them.

| Where                    | Setting                   | Effect                                                                     |
| ------------------------ | ------------------------- | -------------------------------------------------------------------------- |
| Field metadata           | `EnableValidatorNotes`    | `true` shows Validator Notes on the field.                                 |
| `ValidatorNotesSettings` | `Type: "OptionSelection"` | The options come from `TypeSettings.OptionSet`.                            |
| `ValidatorNotesSettings` | `OnlyWhenChanged: true`   | The note shows only on a field whose value differs from the loaded result. |
| `TypeSettings`           | `AllowMultiple: true`     | Several options can be picked.                                             |
| `TypeSettings`           | `AllowRationale: true`    | An optional text box sits under the options.                               |

With `AllowMultiple` or `AllowRationale` on, the field's `ValidatorNotes` holds JSON:

```json
{
  "tags": ["Extraction misread"],
  "rationale": "Letter is typed, so the OCR dropped an i"
}
```

## Build the `reasoning` object

`buildFieldReasoning(proposed, final)` takes the result the widget opened with and the result it saved. It returns one entry for each single-valued top-level field whose value changed, with the tags and rationale read from that field's `ValidatorNotes`:

```ts
import {
  buildFieldReasoning,
  buildReasoning,
} from "@uipath/ui-widgets-validation-station";

const fields = buildFieldReasoning(artifacts.extractionResult, validatedResult);
const reasoning = buildReasoning({ decision, reasons, fields });
```

`buildReasoning` drops empty parts. Write the result to the task under the `reasoning` key.

- Plain note text that is not JSON becomes the `rationale`.
- Tables, field groups and IXP results give no entries.
- A field set back to its original value gives no entry.
