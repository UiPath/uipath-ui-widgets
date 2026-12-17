# @uipath/ui-widgets-classification-station

A React wrapper for the UiPath Document Understanding **Classification Station** — the human-in-the-loop _split and classify_ step. It renders a file's pages next to the original document and lets a reviewer confirm or correct how the classifier split the file into documents, and which document type each one is. It handles web component loading and bucket artifact fetching, and exposes a declarative props API for the station's inputs and outputs.

For a layout of your own, render its two halves instead — [`ClassificationForm` and `ClassificationDocumentViewer`](#compose-your-own-layout-the-form-and-the-viewer), linked by a shared `instanceId`.

It is the step before extraction; [`@uipath/ui-widgets-validation-station`](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station) reviews the extracted values of a document that has already been classified.

## Installation

```bash
npm install @uipath/ui-widgets-classification-station
```

### Peer dependencies

```bash
npm install react@^19.2.0 react-dom@^19.2.0 @uipath/uipath-typescript@^1.5.1
```

## Quick start

> **Note: Theming**
> Add either a `light` or `dark` class to your HTML `<body>` element to enable proper theming.

```tsx
import {
  configureClassificationStationWc,
  ClassificationStation,
  type CsContentValidationData,
} from "@uipath/ui-widgets-classification-station";
import { UiPath } from "@uipath/uipath-typescript/core";
import { useEffect, useState } from "react";

// Once, at app startup — loads the web component from `du-cs-wc`, next to
// your app's own root by default. See "Hosting the web component" below.
configureClassificationStationWc();

function App({ task }: { task: { data: CsContentValidationData } }) {
  const [sdk, setSdk] = useState<UiPath | null>(null);

  useEffect(() => {
    const init = async () => {
      const uipath = new UiPath({
        baseUrl: "https://api.uipath.com",
        orgName: "your-org",
        tenantName: "your-tenant",
        clientId: "your-client-id",
        // `OR.Buckets` is the widget's own need; `OR.Tasks` is for the host
        // code that fetches the task and completes it after submit.
        scope: "OR.Buckets OR.Tasks",
        redirectUri: "http://localhost:3000/callback",
      });
      await uipath.initialize();
      setSdk(uipath);
    };
    init();
  }, []);

  if (!sdk) return <div>Loading...</div>;

  return (
    <ClassificationStation
      sdk={sdk}
      data={task.data}
      onSubmit={(request, result) => {
        if (result?.success) completeTask(request.classification);
      }}
    />
  );
}
```

`theme` defaults to `"light"`, `language` to `ClassificationStationLanguage.English` and `enableSaveAsDraft` to `true`, so the minimal mount just needs `sdk` and `data`.

> **Warning: Call `configureClassificationStationWc` first**
> You must call it once before rendering `ClassificationStation`, and host the web component's files where it expects them. See [Hosting the web component](#hosting-the-web-component).

## Data sources

The widget needs the document types to classify into, the classification to review, a document DOM, and the document itself. There are two ways to give it those:

| Mode              | Pass                         | Who fetches                                                          | Who writes back                                      |
| ----------------- | ---------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------- |
| **Self-fetching** | `sdk` + `data`               | The widget, from the bucket paths on `CsContentValidationData`       | The widget, to `ValidatedClassificationResultsPath`  |
| **Flow document** | `sdk` + `processedDocument`  | The widget, from the run's trace — see [IXP](#ixp-processeddocument) | The widget, as a review record on the producing span |
| **Pre-fetched**   | `artifacts` (+ `documentId`) | You — hand it a `CsDocumentArtifacts` object you already hold        | You, from the request the widget emits               |

**The outputs do not change with the mode.** `onSubmit`, `onSaveAsDraft` and `onReportException` fire for every user action either way, and always carry the request the web component produced. When the widget persisted the classification itself, `onSubmit` and `onSaveAsDraft` get the outcome as a second argument.

The two modes can be mixed: pass `artifacts` **and** `sdk` + `data` to skip the fetch while keeping the built-in write-back.

Every bucket call is scoped to the folder `data` names — `FolderKey`, or `FolderId` when there is no key. If neither is there, the widget renders an error instead of fetching.

### What self-fetching reads and writes

It does what the cloud Classification Station in Action Center does, so either reopens what the other saved:

- **Reads** `TaxonomyPath` (for its `DocumentTypes`), `DocumentObjectModelPath`, `TextPath`, `EncodedDocumentPath`, `CustomizationInfoPath` when set (otherwise every customization is off), and the classification: `ValidatedClassificationResultsPath` once a reviewer has saved one, else `AutomaticClassificationResultsPath`.
- **Writes** submits and drafts alike to `ValidatedClassificationResultsPath`: the `Classifications` array, as a `.zip` holding one JSON file. A submit and a draft write the same file — what makes a submit final is the host completing the Action Center task.
- **Never** reports an exception: route `onReportException` yourself, typically via `OrchestratorDuModule.submitExceptionReport(...)`.

> **Info: `CsDocumentArtifacts`**
> `{ docTypes, classificationResults, dom, text, original, customizationInfo? }` — `docTypes` is the taxonomy's `DocumentTypes` array, not the taxonomy itself, and `original` is the document as a base64 data URL. `classificationResults: null` is meaningful: it loads an unclassified file.

### Owning the round-trip

Everything the widget does internally is exported, so a host can drive the same flow:

| Export                                          | Use                                                                                      |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `fetchCsDocumentArtifacts(sdk, data)`           | Fetch `CsDocumentArtifacts` imperatively — outside render, ahead of time, or in a loader |
| `useCsDocumentArtifacts(sdk, data)`             | The same fetch as a hook                                                                 |
| `submitClassification(sdk, data, request)`      | The submit write-back to `ValidatedClassificationResultsPath`                            |
| `saveClassificationAsDraft(sdk, data, request)` | The draft write-back, to the same path                                                   |

```tsx
import {
  ClassificationStation,
  fetchCsDocumentArtifacts,
  submitClassification,
} from "@uipath/ui-widgets-classification-station";

const artifacts = await fetchCsDocumentArtifacts(sdk, data);

<ClassificationStation
  artifacts={artifacts}
  documentId={data.DocumentId}
  onSubmit={async (request) => {
    const result = await submitClassification(sdk, data, request);
    if (result.success) completeTask(request.classification);
  }}
/>;
```

### IXP (`ProcessedDocument`)

A Flow classification node emits a `ProcessedDocument` rather than a `CsContentValidationData`. It carries the taxonomy (an `IXPClassificationTaxonomy`, whose `segments.items.properties.documentTypeName.anyOf` lists the document types) and the result (an `IXPClassificationResult`) inline, plus `metadata` naming the run that produced it — `traceId`, `spanId`, `folderKey` and `pipelineRunId`, all required. The document, its DOM and its OCR text are read through that run's trace, from the `idpDigitization` span whose `pipelineRunId` matches.

The representation is a type parameter, defaulting to Document Understanding. Name it to get IXP-typed requests and results:

```tsx
<ClassificationStation<"ixp">
  sdk={sdk}
  processedDocument={task.data}
  onSubmit={(request, result) => completeTask(result?.processedDocument)}
/>
```

- **Loading.** The station opens on the classification last saved against the producing span (a draft), else on the payload's `result`. If looking the record up fails, the load fails rather than open on the payload — opening on it would let a submit overwrite the saved draft. A payload the station can't classify (not `type: "Classification"`, a taxonomy with no document types, a result that is not an IXP classification, or missing metadata) renders `Cannot classify this ProcessedDocument: <reason>.` without any call. `documentId` defaults to `metadata.pipelineRunId`.
- **Saving.** Submit and draft record the classification against the producing span; report-as-exception records a rejection with the reason. Unlike the bucket mode, a Flow document's exception is recorded too. `onSubmit`, `onSaveAsDraft` and `onReportException` receive the outcome as their second argument. `request.classification` is an `IXPClassificationResult`, and `automaticClassificationResults` is `null`.
- **Record format.** A review is stored as the `ProcessedDocument` the widget was given, with its `result` replaced by the reviewed classification and `metadata.hitl.draft` set — `true` for a draft, `false` for a submit — under Feedback type `idpClassification`. A record in any other shape is ignored on load.
- **Completing the task is yours.** A submit's `result.processedDocument` is the validated document — the same one the record holds, a `ValidatedClassificationProcessedDocument` — so complete the task with it, verbatim, whatever `result.success` says: a failed record write must not block the review. `toValidatedClassificationProcessedDocument(processedDocument, classification, draft)` builds it when you persist yourself.
- **The form and the viewer.** `ClassificationForm` takes `processedDocument` and saves as `ClassificationStation` does. `ClassificationDocumentViewer` takes it too, and reads only the document — no review lookup.
- **Both payloads.** If `data` and `processedDocument` are both passed, `data` wins.
- **OAuth scopes.** The `sdk`'s token needs `Traces.Api` (the run's spans, and the review record), `OR.Buckets.Read` (the document, DOM and OCR text, via ECS) and `OR.Users.Read` (ECS checks the reviewer's folder permissions with it). A missing scope surfaces as a 401/403 in the load or save error.
- **Hosting.** The artifacts are downloaded in the browser from pre-signed ECS storage URLs, so the host's origin must be in the ECS storage account's CORS rules. Coded apps (`https://{org}.{env}.uipath.host`) are.

The widget does this through exported functions, so a host that fetches up front runs exactly the same code:

| Export                                                                            | Use                                                                                                     |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `fetchClassificationProcessedDocumentArtifacts(sdk, processedDocument)`           | Fetch the `CsIxpDocumentArtifacts` — what the widget fetches given `processedDocument`                  |
| `useClassificationProcessedDocumentArtifacts(sdk, processedDocument)`             | The same fetch as a hook                                                                                |
| `submitClassificationProcessedDocument(sdk, processedDocument, request)`          | Record a submitted classification; its result carries the `processedDocument` to complete the task with |
| `saveClassificationProcessedDocumentAsDraft(sdk, processedDocument, request)`     | Record a draft — the one the next load opens on                                                         |
| `reportClassificationProcessedDocumentException(sdk, processedDocument, request)` | Record a rejection with the reviewer's reason. Replaces a saved draft                                   |

```tsx
const artifacts = await fetchClassificationProcessedDocumentArtifacts(
  sdk,
  processedDocument,
);

<ClassificationStation<"ixp">
  artifacts={artifacts}
  documentId={processedDocument.metadata.pipelineRunId}
  onSubmit={async (request) => {
    const result = await submitClassificationProcessedDocument(
      sdk,
      processedDocument,
      request,
    );
    // Undefined only for a payload the station could not have classified.
    if (result.processedDocument) completeTask(result.processedDocument);
  }}
/>;
```

The save functions are stateless, and saves for one span run one at a time: each edits the span's newest review record, or creates it when there is none, so the widget and a host saving outside it always land on the same record.

> **Info: `CsIxpDocumentArtifacts`**
> `{ docTypes, classificationResults, dom, text, original, customizationInfo? }` — `docTypes` is the `IXPClassificationTaxonomy` and `classificationResults` an `IXPClassificationResult` (never `null`).

## Props

| Prop                 | Type                            | Default   | Description                                                                                                                                                  |
| -------------------- | ------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sdk`                | `UiPath`                        | —         | SDK instance. Required for self-fetching and the built-in write-back.                                                                                        |
| `data`               | `CsContentValidationData`       | —         | The classification task's bucket descriptor. Required for self-fetching.                                                                                     |
| `processedDocument`  | `ProcessedDocument`             | —         | A Flow classification node's output (`ClassificationStation<"ixp">`). See [IXP](#ixp-processeddocument)                                                      |
| `artifacts`          | `CsDocumentArtifactsOf<R>`      | —         | Pre-fetched artifacts. When supplied, no fetch is performed.                                                                                                 |
| `documentId`         | `string`                        | —         | Falls back to `data.DocumentId`, then `processedDocument.metadata.pipelineRunId`. The element waits for it, so the widget assigns it after every data input. |
| `theme`              | `CsTheme`                       | `'light'` | `'light'`, `'dark'`, `'light-hc'`, `'dark-hc'`, or the Apollo Modern `'future-light'` / `'future-dark'`                                                      |
| `language`           | `ClassificationStationLanguage` | `English` | UI language                                                                                                                                                  |
| `isReadonly`         | `boolean`                       | `false`   | Renders without editing affordances                                                                                                                          |
| `enableSaveAsDraft`  | `boolean`                       | `true`    | Offers a **Save as draft** action                                                                                                                            |
| `options`            | `IClassificationStationOptions` | —         | Display and behaviour settings — see [Options](#options). Pass a new object to change them                                                                   |
| `save`               | `ICsSaveCommand`                | —         | Command: saves as **Submit** does, or as a draft with `{ validate: false }`. See [Commands](#commands)                                                       |
| `discardChanges`     | `ICsDiscardChangesCommand`      | —         | Command: `{ value: true }` discards unsaved changes, behind the **Discard** confirmation                                                                     |
| `persistent`         | `boolean`                       | `false`   | Renders the persistent element variant, which survives portal/DOM detachment and is force-destroyed on unmount                                               |
| `pdfSettings`        | `unknown`                       | —         | PDF viewer settings (`IPDFSettings`): the PDF.js cMaps and WASM locations                                                                                    |
| `pageUris`           | `string[]`                      | —         | Pre-rendered page images, one per page, used instead of rendering the PDF                                                                                    |
| `className`, `style` |                                 | —         | Set on the element                                                                                                                                           |

Unset inputs are not assigned, so the element keeps its own defaults. Customization flags — `EnablePageReordering`, `DisableKeyboardShortcuts` — live under `FeatureCustomization` in `artifacts.customizationInfo` (typed `ICustomizationInfoDTO`).

### Options

`options` (`IClassificationStationOptions`) is one object for every display and behaviour setting. Each key is optional; unset, the element keeps its default.

| Key                                                                      | Default    | Description                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `hideSubmitButton`, `hideDiscardButton`, `hideReportAsExceptionButton`   | `false`    | Hide the button and turn off its keyboard shortcut — for a host driving the flows through [commands](#commands)                                                                                                                                                          |
| `classificationSectionPosition`                                          | `'left'`   | Which side of the viewer the classification area starts on. Full station only                                                                                                                                                                                            |
| `defaultClassificationAreaPercentage` / `defaultClassificationAreaWidth` | —          | The classification area's starting width, in percent (wins) or pixels. A width the user dragged wins. Full station only                                                                                                                                                  |
| `enableUserPreferences` / `userPreferencesKeySuffix`                     | `true` / — | Whether the panel side, its width and the shortcuts setting are remembered in browser storage, and under which key. Full station only                                                                                                                                    |
| `documentViewerOptions`                                                  | —          | The viewer's chrome and selection: `floatingButtonsOptions` (`hideZoom`, `hideRotate`, `hidePageNavigation`, `hideSearch`, `showDownloadButton`, …), `disableSelection`, `autoRotationThreshold`, `documentName`                                                         |
| `enableTokenFeatures`                                                    | `true`     | Off, the features that need words selected in the document are turned off: the search, the "Selection mode" button and the document references                                                                                                                           |
| `enableDocumentReferences`                                               | `true`     | Off, hides the document-type references (the reference button, the add, change and remove actions, the page reference menu), their keyboard shortcuts, and drag and area selection in the document. References already in the input are kept in the saved classification |
| `emitResultChanges`                                                      | `false`    | On, `onResultChanged` fires on load and on every change. Not on `ClassificationDocumentViewer`                                                                                                                                                                           |
| `allowNotClassifiedGroups`                                               | `true`     | Lets the reviewer pick the not-classified type for a group                                                                                                                                                                                                               |
| `supportNotClassifiedGroups`                                             | `false`    | Renders a dedicated "not classified" group for unassigned pages                                                                                                                                                                                                          |
| `customNotClassifiedLabel`                                               | —          | Overrides that group's label. Pass it already localized                                                                                                                                                                                                                  |
| `disableShortcutsPanel`                                                  | `false`    | Hides the keyboard-shortcuts entry in the viewer                                                                                                                                                                                                                         |
| `showCreateNewDocTypeOption`                                             | `false`    | Offers "Create new document type" in the type picker; see `onCreateNewDocType`                                                                                                                                                                                           |

"Full station only" keys do nothing on `ClassificationForm` and `ClassificationDocumentViewer`.

`documentViewerOptions.documentName` names the file that "Download document" saves. The [Document Viewer README](../document-viewer/README.md#naming-the-downloaded-document) explains how the viewer adds the extension.

```tsx
<ClassificationStation
  sdk={sdk}
  data={data}
  options={{
    hideReportAsExceptionButton: true,
    classificationSectionPosition: "right",
    documentViewerOptions: { floatingButtonsOptions: { hideRotate: true } },
  }}
/>
```

> **Attention: Keep `options` stable**
> The element compares it by reference. An inline object literal is a new value on every render; hoist it, or `useMemo` it.

### Commands

`save` and `discardChanges` drive the same flows as the station's own buttons, from your own toolbar. Pass a **new object** for every command — the element acts on each new reference.

- `save={{ validate: true }}` (or `{}`) saves as **Submit** does; `{ validate: false }` saves a draft. `onSaveResult` answers every command — `{ success: false, error }` when the element refused the save, an invalid form for one. When the save goes ahead, `onSubmit` / `onSaveAsDraft` fire as for the buttons, and the widget's own write-back runs.
- `discardChanges={{ value: true }}` discards every unsaved change, behind the same confirmation dialog as **Discard**.

```tsx
const [save, setSave] = useState<ICsSaveCommand>();

<button onClick={() => setSave({ validate: true })}>Submit</button>
<ClassificationStation
  sdk={sdk}
  data={data}
  save={save}
  options={{ hideSubmitButton: true }}
  onSaveResult={(result) => !result.success && showError(result.error)}
  onSubmit={(request, result) => result?.success && completeTask()}
/>;
```

## Outputs

| Prop                     | Fires when                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onSubmit`               | The user pressed **Save**, or a `save` command submitted. `(request: CsSaveClassificationRequest, result?)`                                                                    |
| `onSaveAsDraft`          | The user pressed **Save as draft**, or a draft `save` command ran. `(request: CsSaveClassificationAsDraftRequest, result?)`                                                    |
| `onReportException`      | The user reported the file as an exception. `(request: ICsSaveExceptionReportRequest, result?)` — recorded only for a Flow document                                            |
| `onSaveResult`           | A `save` command was answered: `ICsSaveResult`, `{ success, error? }`                                                                                                          |
| `onLoaded`               | The classification and the document viewer have loaded. Once per document                                                                                                      |
| `onDirtyChange`          | Unsaved changes appear or are cleared. A flag set by any edit — gate an "unsaved work" prompt on it                                                                            |
| `onHasChangesChange`     | The classification differs structurally from the one loaded (group count, types, page counts, page positions)                                                                  |
| `onSplitClassifications` | The current split changed: `{ split: [{ documentTypeId, pageRange: '1-3,5' }] }`                                                                                               |
| `onCreateNewDocType`     | The user asked to create a new document type (needs `options.showCreateNewDocTypeOption`); the creation flow is yours                                                          |
| `onResultChanged`        | The classification changed, or loaded: an `IClassifierResultDTO` (an `IXPClassificationResult` for IXP), as **Save as draft** would send it. Needs `options.emitResultChanges` |

`dirty` and `hasChanges` are different signals and neither is derived from the other: assigning an OCR reference to a group sets `dirty` but not `hasChanges`.

> **Attention: Re-feeding the data is destructive**
> The element compares its inputs by reference. A new `classificationResults` (a new `artifacts` or `data`) replaces the loaded groups wholesale, discarding unsaved edits and the selection. Keep the object stable across renders — React state — and persist pending edits before you switch documents.

Keyboard shortcuts act only in the element they are pressed in: several stations on one page, or a linked form and viewer, each answer the keys pressed inside them.

## Compose your own layout: the form and the viewer

The station's two halves are widgets of their own, for a layout the full station doesn't give you — the viewer in a tab, the form in a side panel, either one inside a screen of your own.

| Widget                         | Renders                                            | Data it takes                                                                                                        | Saves                                                  |
| ------------------------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `ClassificationForm`           | The classified groups, their pages and the actions | `CsDocumentArtifacts`, or `sdk` + `data`                                                                             | Yes — the same callbacks and write-back as the station |
| `ClassificationDocumentViewer` | The document viewer                                | `CsViewerArtifacts` (`{ dom, text, original, customizationInfo? }`, so any `CsDocumentArtifacts`), or `sdk` + `data` | Never                                                  |

**Link them with one `instanceId`.** With the same value they work as one station: selecting a group or a page scrolls the viewer, words selected in the viewer can become a group's reference, and the thumbnails the viewer renders show in the form. Without a linked viewer the form shows a blank tile for each page; without a linked form the viewer shows the pages in document order.

```tsx
import {
  ClassificationDocumentViewer,
  ClassificationForm,
  useCsDocumentArtifacts,
} from "@uipath/ui-widgets-classification-station";

function ClassifyScreen({ sdk, data }: Props) {
  // One fetch, shared. `data` must be a stable object (React state, or useMemo).
  const { artifacts, error } = useCsDocumentArtifacts(sdk, data);
  if (error) return <div>{error}</div>;
  if (!artifacts) return <div>Loading…</div>;

  const instanceId = `cs-${data.DocumentId}`;
  return (
    <div className="classify-grid">
      <ClassificationDocumentViewer
        artifacts={artifacts}
        documentId={data.DocumentId}
        instanceId={instanceId}
      />
      <ClassificationForm
        sdk={sdk}
        data={data}
        artifacts={artifacts}
        instanceId={instanceId}
        onSubmit={(request, result) => result?.success && completeTask()}
      />
    </div>
  );
}
```

Must-knows:

1. **Render both from the same parent, with the same `artifacts`.** A linked viewer takes its page order from the form, so it must connect no later than the form; one mounted after its form has loaded never finishes loading. Each widget waits for both elements to be defined, so two rendered together mount in the same commit. Don't gate one of them behind state of its own, such as a tab that renders it later or a second fetch.
2. **`instanceId` is read once**, when the element is created. To remount a linked pair on the same document, give it a fresh value: a removed element still answers the old id for a moment after it disconnects.
3. **Only the form needs `sdk` + `data`.** The viewer never saves; given `sdk` + `data` it only fetches the document a second time.
4. **Give both the same `customizationInfo`**, since each applies its own. With shared `artifacts` they already do, and an unset one on the viewer takes the form's.
5. **Size them.** Both render `display: inline` custom elements: give each a block box with a height, e.g. `style={{ display: "block", height: "100%" }}`.

The viewer reports `onLoaded`, `onReady`, `onCurrentPageChange` (1-based) and `onPageCountChange`; the form reports everything the station does.

## Language enum

`ClassificationStationLanguage` lists the 14 languages the station ships translations for: `German` (`de`), `English` (`en`), `Spanish` (`es`), `SpanishMexico` (`es-MX`), `French` (`fr`), `Japanese` (`ja`), `Korean` (`ko`), `Portuguese` (`pt`), `PortugueseBrazil` (`pt-BR`), `Romanian` (`ro`), `Russian` (`ru`), `Turkish` (`tr`), `ChineseSimplified` (`zh-CN`), `ChineseTraditional` (`zh-TW`).

## Hosting the web component

`configureClassificationStationWc` loads `@uipath/du-classification-station-wc` at runtime from a URL, rather than bundling it into your app — the bundle is several megabytes, and it resolves its own `du-assets/` (pdf.js, decoders, translations) and `media/` (fonts) relative to where `main.js` is served.

| Option          | Default                               | Description                                                                                                   |
| --------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `deploymentUrl` | `du-cs-wc` joined onto `getAppBase()` | Base URL the web component's files are served from. A string, or a `() => string \| Promise<string>` resolver |
| `includeFonts`  | `false`                               | Injects the component's `fonts.css` (Material Icons) as a light-DOM stylesheet                                |

Serve the **whole** contents of `node_modules/@uipath/du-classification-station-wc` at that URL — for Vite, copy it into `public/du-cs-wc` before `dev` and `build`. Without `du-assets/`, page rendering, thumbnails and translations 404 silently; without `media/`, `includeFonts` loads no fonts. Keep the staged copy out of git and in step with the version this package's types are built against (`1.0.0`). pdf.js is not bundled into `main.js`: the element loads it from `du-assets/` at run time, and shows a load error with a _Retry_ button when it cannot.

The notes in the Validation Station README's [Hosting the web component](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#hosting-the-web-component) apply here as well: call it once, the returned promise is the error channel, `deploymentUrl` is a script source — never derive it from user input — and self-hosting needs no more than `script-src 'self'`.

### Fonts

`fonts.css` in the npm package carries **Material Icons only** — the one font the component cannot do without. The component's text inherits your app's font stack; install [`@uipath/apollo-fonts`](https://www.npmjs.com/package/@uipath/apollo-fonts) and import its `font.css` for the UiPath typography.

## Exported types

```ts
import {
  ClassificationDocumentViewer,
  ClassificationForm,
  ClassificationStation,
  ClassificationStationLanguage,
  CLASSIFICATION_DOCUMENT_VIEWER_TAG,
  CLASSIFICATION_FORM_TAG,
  CLASSIFICATION_STATION_TAG,
  CS_WC_TAGS,
  configureClassificationStationWc,
  fetchClassificationProcessedDocumentArtifacts,
  fetchCsDocumentArtifacts,
  joinDeploymentUrl,
  reportClassificationProcessedDocumentException,
  saveClassificationAsDraft,
  saveClassificationProcessedDocumentAsDraft,
  submitClassification,
  submitClassificationProcessedDocument,
  toValidatedClassificationProcessedDocument,
  useClassificationProcessedDocumentArtifacts,
  useCsDocumentArtifacts,
} from "@uipath/ui-widgets-classification-station";
import type {
  ClassificationDocumentViewerEventProps,
  ClassificationDocumentViewerProps,
  ClassificationFormProps,
  ClassificationResultOf,
  ClassificationStationEventProps,
  ClassificationStationProps,
  ClassificationStationWcConfig,
  CsArtifactsSource,
  CsArtifactsSourceOf,
  CsClassificationProps,
  CsCommonProps,
  CsContentValidationData,
  CsDocumentArtifacts,
  CsDocumentArtifactsOf,
  CsIxpDocumentArtifacts,
  CsLinkProps,
  CsRepresentation,
  CsSaveCallbacks,
  CsSaveClassificationAsDraftRequest,
  CsSaveClassificationRequest,
  CsTheme,
  CsViewerArtifacts,
  CsViewerArtifactsSource,
  CsViewerRenderingProps,
  DocumentViewerFloatingButtonsOptions,
  DocumentViewerOptions,
  IClassificationDocumentBoundsDTO,
  IClassificationResultDTO,
  IClassificationStationOptions,
  IClassifierResultDTO,
  ICsDiscardChangesCommand,
  ICsSaveCommand,
  ICsSaveExceptionReportRequest,
  ICsSaveResult,
  ICustomizationInfoDTO,
  IFeatureCustomization,
  InteractionType,
  IReportAsExceptionDTO,
  IXPClassificationAttribution,
  IXPClassificationDocumentTypeOption,
  IXPClassificationResult,
  IXPClassificationSegment,
  IXPClassificationTaxonomy,
  ProcessedDocument,
  ProcessedDocumentMetadata,
  ProcessedDocumentTaxonomy,
  ProcessedDocumentType,
  SaveClassificationResult,
  SplitClassification,
  SplitClassifications,
  ValidatedClassificationProcessedDocument,
} from "@uipath/ui-widgets-classification-station";
```

`CsSaveClassificationRequest<R>` and `CsSaveClassificationAsDraftRequest<R>` are the web component's `ICsSaveClassificationRequest<R>` and `ICsSaveClassificationAsDraftRequest<R>`. `R` is `CsRepresentation` — `"du"` by default, `"ixp"` for a Flow document — and the widgets, `CsSaveCallbacks<R>`, `CsDocumentArtifactsOf<R>` and `ClassificationResultOf<R>` take it the same way.

## Development

```bash
# Build
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## License

MIT
