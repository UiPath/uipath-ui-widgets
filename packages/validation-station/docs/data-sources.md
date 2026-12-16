# Data sources and the round trip

> **Note:** Start with the [package README](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#readme) for install, hosting and a working Coded Action App.

How the widget gets its document, and how to load and save it yourself when the self-fetching default does not fit.

The widget needs the taxonomy, the extraction result, the document's DOM and text, the document itself, and its customization info. There are three mutually exclusive ways to give it those:

| Mode                     | Pass                         | Who fetches                                                         | Who writes back                                       |
| ------------------------ | ---------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- |
| **① Self-fetching**      | `sdk` + `data`               | The widget, from the bucket paths on `ContentValidationData`        | The widget, to `ValidatedExtractionResultsPath`       |
| **① Self-fetching, IXP** | `sdk` + `processedDocument`  | The widget, through the Flow run that produced the document         | The widget, as a review recorded against the Flow run |
| **② Pre-fetched**        | `artifacts` (+ `documentId`) | You — pass a `DuDocumentArtifacts` or `IxpDocumentArtifacts` object | You, from the request the widget emits                |

If both `data` and `processedDocument` are set, `data` wins.

With `data`, the widget reads and writes the bucket in the folder the payload names: `FolderKey` if set, else `FolderId`. If neither is set, it shows an error instead of fetching.

Use pre-fetched mode when:

- **You need to change the taxonomy or the extraction first.** Fetch them with `fetchDuDocumentArtifacts` (or `fetchProcessedDocumentArtifacts` for IXP), edit them, and pass the result as `artifacts`.
- **Your app runs the extraction itself,** calling Document Understanding directly rather than opening a task a workflow raised. Pass the digitization and extraction results you got back as `artifacts`.
- **The artifacts are already in memory,** for example fetched once and shared with the [subcomponents](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/validation-station-subcomponents.md).
- **The review is saved somewhere other than `ValidatedExtractionResultsPath`.**

> **Info: `DuDocumentArtifacts`**
> `{ taxonomy, extractionResult, dom, text, customizationInfo, original }` — `original` is the document the viewer renders, as a data URI (`data:application/pdf;base64,…`). `IxpDocumentArtifacts` has the same shape, with `taxonomy` an `IXPTaxonomy` and `extractionResult` an `IXPReviewedExtraction` (an `IXPExtraction` plus optional `confirmations`).

## Owning the round trip

The functions the widget uses to load and save a DU document are exported, so you can do the same from your own code:

| Export                                         | Use                                                                                      |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `fetchDuDocumentArtifacts(sdk, data)`          | Fetch the `DuDocumentArtifacts`, outside a component                                     |
| `useDuDocumentArtifacts(sdk, data)`            | The same fetch as a hook, for when the fetch belongs to a component's lifecycle          |
| `submitValidatedData(sdk, data, request)`      | The submit flow: `ProcessExtractedData`, then upload to `ValidatedExtractionResultsPath` |
| `saveValidatedDataAsDraft(sdk, data, request)` | The draft flow: upload `validatedData` straight to the bucket                            |

```tsx
import {
  fetchDuDocumentArtifacts,
  submitValidatedData,
  saveValidatedDataAsDraft,
  ValidationStation,
  type DuDocumentArtifacts,
} from "@uipath/ui-widgets-validation-station";

function HostOwnedReview({ sdk, data }) {
  const [artifacts, setArtifacts] = useState<DuDocumentArtifacts | null>(null);

  useEffect(() => {
    fetchDuDocumentArtifacts(sdk, data).then(setArtifacts);
  }, [sdk, data]);

  if (!artifacts) return <div>Loading document…</div>;

  return (
    <ValidationStation
      artifacts={artifacts}
      documentId={data.DocumentId}
      // no sdk / data — the host loads and persists
      onSubmit={async (request) => {
        const result = await submitValidatedData(sdk, data, request);
        afterSubmit(result);
      }}
      onSaveAsDraft={(request) => saveValidatedDataAsDraft(sdk, data, request)}
    />
  );
}
```

The request payloads are exported too — `IVsSaveValidatedDataRequest`, `IVsSaveValidatedDataAsDraftRequest` and `IVsSaveExceptionReportRequest` — so handlers declared outside JSX can name their parameter.

## IXP (`ProcessedDocument`)

A Flow IXP extract node emits a `ProcessedDocument` rather than a `ContentValidationData`. It carries the taxonomy (an `IXPTaxonomy`) and the result (an `IXPExtraction`) inline, plus `metadata` naming the run that produced it — `traceId`, `spanId`, `folderKey` and `pipelineRunId`, all required. The document, its DOM and its OCR text are read through that run's trace, from the `idpDigitization` span whose `pipelineRunId` matches; a Flow run that extracts several documents shares one trace, so each document is told apart by its pipeline run.

```tsx
<ValidationStation
  sdk={sdk}
  processedDocument={processedDocument}
  onSubmit={(request, result) => {
    // Names from the README's IXP example
    if (result?.processedDocument)
      app.completeTask("Approve", {
        processedDocument: result.processedDocument,
      });
  }}
/>
```

- **Loading.** The document opens on the result last saved against the producing span (a draft), else on the payload's `result`. A draft reopens with the values the reviewer had confirmed. `documentId` defaults to `metadata.pipelineRunId`.
- **Saving.** Submit and draft record the review against the producing span; report-as-exception records a rejection with the reason. `request.validatedData` is an `IXPExtraction` on submit, and an `IXPReviewedExtraction` — the same plus the reviewer's `confirmations` — on a draft.
- **Record format.** A review is stored as the `ProcessedDocument` the widget was given, with its `result` replaced by the validated one and `metadata.hitl.draft` set — `true` for a draft, `false` for a submit. A record in any other shape is ignored on load, and the document opens on the payload's `result`.
- **Completing the task is yours.** A submit's `result.processedDocument` is the validated document, set whatever `result.success` says, so a failed record write doesn't block the review. Complete the task with it under the name your app's schema gives it, as in the [README example](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#from-a-flow-ixp-extract-node). `toValidatedProcessedDocument(processedDocument, validatedData, draft)` builds it when you persist yourself.
- **Subcomponents.** `FieldsForm` saves a Flow document as `ValidationStation` does. See the [subcomponents guide](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/validation-station-subcomponents.md#ixp-documents).
- **OAuth scopes.** The `sdk`'s token needs `Traces.Api` (the run's spans, and the review record) `OR.Buckets.Read` (the document, DOM and OCR text, via ECS) and `OR.Users.Read` (ECS checks the reviewer's folder permissions through Orchestrator before it hands out a download link). A coded action app completing the task also needs `OR.Tasks`. A missing scope surfaces as a 401/403 in the load or save error.
- **Hosting.** The artifacts are downloaded in the browser from pre-signed ECS storage URLs, so the host's origin must be in the ECS storage account's CORS rules. Coded apps (`https://{org}.{env}.uipath.host`) are.

The functions the widget uses are exported here too:

| Export                                                              | Use                                                                             |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `fetchProcessedDocumentArtifacts(sdk, processedDocument)`           | Fetch the `IxpDocumentArtifacts`, outside a component                           |
| `useProcessedDocumentArtifacts(sdk, processedDocument)`             | The same fetch as a hook, for when the fetch belongs to a component's lifecycle |
| `submitProcessedDocument(sdk, processedDocument, request)`          | Record a submitted review; its result carries the validated `processedDocument` |
| `saveProcessedDocumentAsDraft(sdk, processedDocument, request)`     | Record a draft — the one the next load opens on                                 |
| `reportProcessedDocumentException(sdk, processedDocument, request)` | Record a rejection with the reviewer's reason. Replaces a saved draft           |

```tsx
const artifacts = await fetchProcessedDocumentArtifacts(sdk, processedDocument);

<ValidationStation
  artifacts={artifacts}
  onSubmit={async (request) => {
    const result = await submitProcessedDocument(
      sdk,
      processedDocument,
      request,
    );
    // Undefined only for a payload the station could not have reviewed.
    // Names from the README's IXP example
    if (result.processedDocument)
      app.completeTask("Approve", {
        processedDocument: result.processedDocument,
      });
  }}
  onSaveAsDraft={(request) =>
    saveProcessedDocumentAsDraft(sdk, processedDocument, request)
  }
/>;
```

The save functions are stateless: each one edits the span's newest review record, or creates it when there is none, so the widget and a host saving outside it always land on the same record.
