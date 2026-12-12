# Props, events and commands

> **Note:** Start with the [package README](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#readme) for install, hosting and a working Coded Action App.

Every prop, every callback, and how to drive the widget from your own code.

## Props

### The document

Pass one of these three combinations.

| Path                     | Pass                          |
| ------------------------ | ----------------------------- |
| ① Document Understanding | `sdk` + `data`                |
| ① Flow IXP               | `sdk` + `processedDocument`   |
| ② Individual inputs      | `artifacts`, and `documentId` |

| Prop                | Type                                          | Description                                                                                                                                                                             |
| ------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sdk`               | `UiPath`                                      | UiPath SDK instance. The widget fetches and saves the document through it                                                                                                               |
| `data`              | `ContentValidationData`                       | A Document Understanding validation payload: the bucket paths, the document ID and its folder. Wins over `processedDocument`                                                            |
| `processedDocument` | `ProcessedDocument`                           | A Flow IXP extract node's output — see [IXP documents](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/data-sources.md#ixp-processeddocument) |
| `artifacts`         | `DuDocumentArtifacts \| IxpDocumentArtifacts` | The pieces the widget would otherwise fetch. Wins over the others: nothing is fetched                                                                                                   |
| `documentId`        | `string`                                      | The document ID forwarded to the web component. With ①, it defaults to `data.DocumentId` or `processedDocument.metadata.pipelineRunId`                                                  |

### Display

All optional.

| Prop         | Type                        | Default   | Description                                                                                             |
| ------------ | --------------------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `theme`      | `DuTheme`                   | `'light'` | `'light'`, `'dark'`, `'light-hc'`, `'dark-hc'`, or the Apollo Modern `'future-light'` / `'future-dark'` |
| `language`   | `ValidationStationLanguage` | `English` | UI language (see [the enum](#language-enum))                                                            |
| `isReadonly` | `boolean`                   | `false`   | Renders in read-only mode                                                                               |
| `persistent` | `boolean`                   | `false`   | Renders the persistent element variant, which survives portal/DOM detachment (e.g. tab switches)        |
| `options`    | `IValidationStationOptions` | —         | Fine-grained UI feature flags, passed through to the element as given                                   |

### Commands

Optional. Each fires when you pass a new object. See [Examples](#examples).

| Prop                             | Type                             | Description                                                                                                       |
| -------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `save`                           | `{ validate: boolean }`          | `{ validate: true }` triggers **submit**, which validates first; `{ validate: false }` triggers **save as draft** |
| `discardChanges`                 | `{ value: boolean }`             | Triggers **discard changes**. `value` is ignored                                                                  |
| `setFieldValueByPath`            | `SetFieldValueByPath`            | Sets a field value addressed by a path of `{ fieldName, valueIndex }` segments                                    |
| `selectAndFocusFieldValueByPath` | `SelectAndFocusFieldValueByPath` | Selects and focuses a field value by path, and its reference in the document if any                               |
| `deleteFieldValueByPath`         | `DeleteFieldValueByPath`         | Deletes a field value by path                                                                                     |

The callbacks are below.

## Reacting to save, draft and exception flows

Each button in the widget's action bar fires one callback with the request the web component produced. `result` is set only when the widget saved the action itself.

Each callback is `(request, result?) => void`.

| Callback            | With `sdk` + `data`, the widget…                                              | With `sdk` + `processedDocument`, the widget… | With `artifacts`, save it yourself with…                                          |
| ------------------- | ----------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------- |
| `onSubmit`          | runs `ProcessExtractedData`, then uploads to `ValidatedExtractionResultsPath` | records the review against the Flow run       | `submitValidatedData` / `submitProcessedDocument`                                 |
| `onSaveAsDraft`     | uploads `validatedData` to the bucket                                         | records a draft                               | `saveValidatedDataAsDraft` / `saveProcessedDocumentAsDraft`                       |
| `onReportException` | does nothing; the reason is at `request.exceptionReport.Reason`               | records a rejection                           | `OrchestratorDuModule.submitExceptionReport` / `reportProcessedDocumentException` |

`result` is a `SaveValidatedDataResult`: `{ success, error? }`, plus, on a Flow document's submit, the `processedDocument` to complete the task with. The widget shows no success or error messages of its own.

For a Document Understanding validation task (for example, in a standalone inbox app), report the exception to the task yourself:

```tsx
import { OrchestratorDuModule } from "@uipath/uipath-typescript/orchestrator-du-module";

<ValidationStation
  sdk={sdk}
  data={data}
  onReportException={(request) =>
    new OrchestratorDuModule(sdk).submitExceptionReport(
      task.id,
      request.documentId,
      request.exceptionReport?.Reason ?? "",
      { folderId: task.folderId },
    )
  }
/>;
```

## Reading the document state

The other callbacks:

| Prop                                     | Fires when                                                                                                                                                                                                                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onExtractionResultChanged`              | Any change to the extraction result — needs `options={{ emitDtoStateChanges: true }}`. An IXP document reports an `IXPReviewedExtraction`, with its `confirmations`                                                                                                                          |
| `onLoaded`                               | The element finished loading                                                                                                                                                                                                                                                                 |
| `onDirtyChange`                          | Unsaved changes appear or are cleared                                                                                                                                                                                                                                                        |
| `onIsValidChange`                        | Validity flips (`true` = no Must rule broken, no invalid values)                                                                                                                                                                                                                             |
| `onDocumentTypeChanged`                  | The user picks another document type                                                                                                                                                                                                                                                         |
| `onFieldValueSelected`                   | The user selects a field value                                                                                                                                                                                                                                                               |
| `onFieldValueChanged`                    | The user edits a field value                                                                                                                                                                                                                                                                 |
| `onBusinessRulesEvaluated`               | Validation errors and business rules are re-evaluated                                                                                                                                                                                                                                        |
| `onSaveResult`                           | A `save` command completes                                                                                                                                                                                                                                                                   |
| `onSetFieldValueByPathResult`            | A `setFieldValueByPath` command completes                                                                                                                                                                                                                                                    |
| `onSelectAndFocusFieldValueByPathResult` | A `selectAndFocusFieldValueByPath` command completes                                                                                                                                                                                                                                         |
| `onDeleteFieldValueByPathResult`         | A `deleteFieldValueByPath` command completes                                                                                                                                                                                                                                                 |
| `onFieldsPanelWidthChanged`              | The fields panel is resized (width in px)                                                                                                                                                                                                                                                    |
| `onFieldsPanelSideChanged`               | The panel moves to the other side of the viewer                                                                                                                                                                                                                                              |
| `onWcMessage`                            | The element publishes a message on its bus (`ui-du-vs-wc-message`): the [confidence popover](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/customizing.md#the-confidence-popover) opening and closing. `message.instanceId` tells elements apart |

> **Attention: Commands need a loaded document**
> `setFieldValueByPath`, `selectAndFocusFieldValueByPath` and `deleteFieldValueByPath` resolve their `path` against the taxonomy and the current extraction result, so one issued before those arrive fails to resolve. Gate on `onLoaded`, and wire the matching `*Result` callback — it carries the reason (`No field value found at path …`), which is otherwise invisible.

The subcomponents report subsets of this set — see [subcomponents](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/validation-station-subcomponents.md).

## Language enum

`ValidationStationLanguage` provides all supported locales:

```ts
import { ValidationStationLanguage } from "@uipath/ui-widgets-validation-station";

ValidationStationLanguage.English; // "en"
ValidationStationLanguage.German; // "de"
ValidationStationLanguage.Spanish; // "es"
ValidationStationLanguage.SpanishMexico; // "es-MX"
ValidationStationLanguage.French; // "fr"
ValidationStationLanguage.Japanese; // "ja"
ValidationStationLanguage.Korean; // "ko"
ValidationStationLanguage.Portuguese; // "pt"
ValidationStationLanguage.PortugueseBrazil; // "pt-BR"
ValidationStationLanguage.Romanian; // "ro"
ValidationStationLanguage.Russian; // "ru"
ValidationStationLanguage.Turkish; // "tr"
ValidationStationLanguage.ChineseSimplified; // "zh-CN"
ValidationStationLanguage.ChineseTraditional; // "zh-TW"
```

## Examples

### Setting a field value by path

Address fields by path when you have nested groups or table rows. Each segment is `{ fieldName, valueIndex }`.

```tsx
import { useState } from "react";
import {
  ValidationStation,
  type SetFieldValueByPath,
} from "@uipath/ui-widgets-validation-station";

function App({ sdk, data }) {
  const [fieldValueByPath, setFieldValueByPath] = useState<
    SetFieldValueByPath | undefined
  >(undefined);

  return (
    <>
      <button
        onClick={() =>
          setFieldValueByPath({
            path: [
              { fieldName: "Invoice", valueIndex: 0 }, // parent field name
              { fieldName: "Amount", valueIndex: 0 }, // child field name
            ],
            update: { Value: "100.00", OperatorConfirmed: true },
          })
        }
      >
        Set Amount by path
      </button>
      <ValidationStation
        sdk={sdk}
        data={data}
        setFieldValueByPath={fieldValueByPath}
      />
    </>
  );
}
```

`selectAndFocusFieldValueByPath` and `deleteFieldValueByPath` work the same way, with only a `path`.

### Triggering save

```tsx
const [save, setSave] = useState<{ validate: boolean } | undefined>(undefined);

<button onClick={() => setSave({ validate: true })}>Save</button>
<ValidationStation sdk={sdk} data={data} save={save} />
```
