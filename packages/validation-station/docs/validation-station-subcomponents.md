# Building with the Validation Station subcomponents

The subcomponents are the panels of the Validation Station as separate React elements you lay out yourself: `DocumentViewer`, `FieldsForm`, `TableEditor`, `BusinessRulesPanel` and `DocumentTypeField`. They render web components from the same package as `ValidationStation`, so the install, hosting and auth in the [package README](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station) apply unchanged. This page covers only what composing them adds.

## When you need this

- **Your own layout:** the viewer in one place, the fields in a drawer, the line items in a sheet, the rules in a side panel.
- **One or two panels only,** for example a fields form next to the viewer.
- **Panels that stay linked:** select a field and the viewer highlights it, click a rule and its field focuses.

For the standard review screen, use `ValidationStation`; don't recompose it from the panels. For a viewer on its own, with no form linked to it, use [`@uipath/ui-widgets-document-viewer`](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/document-viewer).

## Five things to get right

1. **Fetch once, in the parent.** Call `useDuDocumentArtifacts(sdk, data)` (or `useProcessedDocumentArtifacts(sdk, processedDocument)` for a Flow document) once, and pass the same `artifacts` to every panel. A panel given `sdk` + `data` fetches for itself, so five of them download the same document five times.
2. **One `instanceId` per document, and per contract.** Panels with the same `instanceId` share one store, and that is all the linking needs. Use a different one for each document on screen, and never let a DU and an IXP rendering of a document share one: panels fed the wrong representation show every field as "Is missing". It cannot change once mounted.
3. **Leave `persistent` off in a fixed layout.** It is off by default. With it on, React StrictMode's throwaway unmount destroys the element, and the panel renders blank. Turn it on only for a panel that really moves across the DOM, such as into a portal.
4. **Only `FieldsForm` saves.** The table editor and the document type field edit the shared store, and those edits are saved when the reviewer saves through the form. Give `sdk` + `data` to the form only.
5. **Hide the form's own copies.** When you render `BusinessRulesPanel` or `DocumentTypeField` as panels, pass `hideBusinessRules: true` and `hideDocumentTypeField: true` in the form's `options`, or they appear twice.

## The subcomponents

| Component            | What it is                                 | Edits             | Saves   | Extra props worth knowing                                                  |
| -------------------- | ------------------------------------------ | ----------------- | ------- | -------------------------------------------------------------------------- |
| `DocumentViewer`     | The page and text viewer, with highlights  | —                 | —       | `onTokensSelect`, `onCurrentPageChange`, `goToPage`                        |
| `FieldsForm`         | The extracted fields, and the save buttons | Fields            | **Yes** | `sdk`, `data`, `options`, `onSubmit`, `onSaveAsDraft`, `onReportException` |
| `TableEditor`        | The editor for one table field             | Cells, rows       | —       | `onClosed`, `isTableSelectionEnabled`                                      |
| `BusinessRulesPanel` | The evaluated business rules               | —                 | —       | `onBusinessRuleClick`, `onBusinessRulesToggle`                             |
| `DocumentTypeField`  | The document type selector                 | The document type | —       | `onDocumentTypeChanged`, `onPanelOpenChange`                               |

The panels render the compact display mode, or the modern one with `DisplayMode: 'modern'` in `customizationInfo`. Give every linked panel the same `DisplayMode`.

Every panel also takes `artifacts`, `documentId`, `instanceId`, `theme`, `language`, `persistent`, `isReadonly`, `className` and `style`. The viewer usually wants `style={{ height: "100%" }}`.

## Example: a Coded Action App

A sketch of the [`action-app-with-document-validation-subcomponents`](https://github.com/UiPath/uipath-typescript/tree/main/samples/coded-action-apps/action-app-with-document-validation-subcomponents) sample: the task's document reviewed in five panels. `sdk` and `app` are created as in the README's [quick start](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#quick-start-a-coded-action-app).

```tsx
import {
  BusinessRulesPanel,
  DocumentTypeField,
  DocumentViewer,
  FieldsForm,
  TableEditor,
  useDuDocumentArtifacts,
} from "@uipath/ui-widgets-validation-station";

function Workspace({ task }) {
  const data = task.data.contentValidationData;
  // Fetched once, here, and shared by all five panels.
  const { artifacts, error } = useDuDocumentArtifacts(sdk, data);
  if (error) return <p>Failed to load the document: {error}</p>;
  if (!artifacts) return <p>Loading the document…</p>;

  const shared = {
    artifacts,
    documentId: data.DocumentId,
    instanceId: `review-${data.DocumentId}`,
    isReadonly: task.isReadOnly,
  };

  return (
    <div className="workspace">
      <DocumentViewer {...shared} style={{ height: "100%" }} />
      <DocumentTypeField {...shared} />
      <FieldsForm
        {...shared}
        sdk={sdk}
        data={data}
        options={{
          hideBusinessRules: true,
          hideDocumentTypeField: true,
          hideReportAsExceptionButton: true,
        }}
        onSubmit={(_request, result) => {
          // completeTask replaces the task's data: pass all of it back.
          if (result?.success) app.completeTask("Submit", task.data);
        }}
      />
      <TableEditor {...shared} />
      <BusinessRulesPanel {...shared} />
    </div>
  );
}
```

For a standalone web app that lists validation tasks and opens each in a custom workspace, see the [`document-validation-subcomponents-app`](https://github.com/UiPath/uipath-typescript/tree/main/samples/document-validation-subcomponents-app) sample.

> **Note: Hide a panel, don't unmount it**
> To show a panel on demand (a fields drawer, a line-items sheet), keep it mounted and hide it with CSS, plus `inert` so it takes no focus. Unmounting destroys its element: a hidden fields form stops validating and tracking edits, and a table editor mounted late misses the table field the reviewer just picked.

## IXP documents

`FieldsForm`, `TableEditor` and `DocumentViewer` take a Flow `processedDocument`, or `IxpDocumentArtifacts`, as `ValidationStation` does. `BusinessRulesPanel` and `DocumentTypeField` don't: the web component evaluates rules and document types for Document Understanding only, and their props reject IXP artifacts at compile time.

```tsx
const { artifacts, error } = useProcessedDocumentArtifacts(
  sdk,
  processedDocument,
);
// …error and loading states as above…
const { pipelineRunId, spanId } = processedDocument.metadata;
const shared = {
  artifacts,
  documentId: pipelineRunId,
  instanceId: `review-${pipelineRunId}-${spanId}`, // unique per Flow document
};

return (
  <>
    <DocumentViewer {...shared} style={{ height: "100%" }} />
    <FieldsForm
      {...shared}
      sdk={sdk}
      processedDocument={processedDocument}
      // Complete the task with the validated document, verbatim: the next node reads it.
      onSubmit={(_request, result) => {
        if (result?.processedDocument) completeTask(result.processedDocument);
      }}
    />
    <TableEditor {...shared} />
  </>
);
```

- **Saving** works as for `ValidationStation`: see [IXP (`ProcessedDocument`)](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/data-sources.md#ixp-processeddocument). Completing the task is still yours.
- **Cite with `references`.** The fields form and the table editor have no document to place `boundingBoxes` in, so an extraction whose sources cite by `boundingBoxes` alone shows no values. Current IXP models cite with `references`.
- **Events report in the document's representation.** `onExtractionResultChanged` hands back an `IXPReviewedExtraction` for an IXP document.

## Linking

With one shared `instanceId`, the panels link on their own:

- Select a field in the form, and the viewer highlights it.
- Click a rule, and its field focuses.
- Select a table field, and the table editor opens on it.
- Change the document type, and the form switches to the new type's fields.

The `on*` callbacks (`onFieldValueSelected`, `onBusinessRuleClick`, `onDocumentTypeChanged`, `onTokensSelect`, …) are for your own reactions, such as a status bar or analytics.
