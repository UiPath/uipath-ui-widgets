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

| Mode              | Pass                         | Who fetches                                                    | Who writes back                                     |
| ----------------- | ---------------------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| **Self-fetching** | `sdk` + `data`               | The widget, from the bucket paths on `CsContentValidationData` | The widget, to `ValidatedClassificationResultsPath` |
| **Pre-fetched**   | `artifacts` (+ `documentId`) | You — hand it a `CsDocumentArtifacts` object you already hold  | You, from the request the widget emits              |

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

## Props

| Prop                 | Type                            | Default   | Description                                                                                                    |
| -------------------- | ------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| `sdk`                | `UiPath`                        | —         | SDK instance. Required for self-fetching and the built-in write-back.                                          |
| `data`               | `CsContentValidationData`       | —         | The classification task's bucket descriptor. Required for self-fetching.                                       |
| `artifacts`          | `CsDocumentArtifacts`           | —         | Pre-fetched artifacts. When supplied, no fetch is performed.                                                   |
| `documentId`         | `string`                        | —         | Falls back to `data.DocumentId`. The element waits for it, so the widget assigns it after every data input.    |
| `theme`              | `CsTheme`                       | `'light'` | `'light'`, `'dark'`, `'light-hc'`, `'dark-hc'`, or the Apollo Modern `'future-light'` / `'future-dark'`        |
| `language`           | `ClassificationStationLanguage` | `English` | UI language                                                                                                    |
| `isReadonly`         | `boolean`                       | `false`   | Renders without editing affordances                                                                            |
| `enableSaveAsDraft`  | `boolean`                       | `true`    | Offers a **Save as draft** action                                                                              |
| `options`            | `IClassificationStationOptions` | —         | Display and behaviour settings — see [Options](#options). Pass a new object to change them                     |
| `save`               | `ICsSaveCommand`                | —         | Command: saves as **Submit** does, or as a draft with `{ validate: false }`. See [Commands](#commands)         |
| `discardChanges`     | `ICsDiscardChangesCommand`      | —         | Command: `{ value: true }` discards unsaved changes, behind the **Discard** confirmation                       |
| `persistent`         | `boolean`                       | `false`   | Renders the persistent element variant, which survives portal/DOM detachment and is force-destroyed on unmount |
| `pdfSettings`        | `unknown`                       | —         | PDF viewer settings (`IPDFSettings`): the PDF.js cMaps and WASM locations                                      |
| `pageUris`           | `string[]`                      | —         | Pre-rendered page images, one per page, used instead of rendering the PDF                                      |
| `className`, `style` |                                 | —         | Set on the element                                                                                             |

Unset inputs are not assigned, so the element keeps its own defaults. Customization flags — `EnablePageReordering`, `DisableKeyboardShortcuts` — live under `FeatureCustomization` in `artifacts.customizationInfo` (typed `ICustomizationInfoDTO`).

### Options

`options` (`IClassificationStationOptions`) is one object for every display and behaviour setting. Each key is optional; unset, the element keeps its default.

| Key                                                                      | Default    | Description                                                                                                                                                                                      |
| ------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `hideSubmitButton`, `hideDiscardButton`, `hideReportAsExceptionButton`   | `false`    | Hide the button and turn off its keyboard shortcut — for a host driving the flows through [commands](#commands)                                                                                  |
| `classificationSectionPosition`                                          | `'left'`   | Which side of the viewer the classification area starts on. Full station only                                                                                                                    |
| `defaultClassificationAreaPercentage` / `defaultClassificationAreaWidth` | —          | The classification area's starting width, in percent (wins) or pixels. A width the user dragged wins. Full station only                                                                          |
| `enableUserPreferences` / `userPreferencesKeySuffix`                     | `true` / — | Whether the panel side, its width and the shortcuts setting are remembered in browser storage, and under which key. Full station only                                                            |
| `documentViewerOptions`                                                  | —          | The viewer's chrome and selection: `floatingButtonsOptions` (`hideZoom`, `hideRotate`, `hidePageNavigation`, `hideSearch`, `showDownloadButton`, …), `disableSelection`, `autoRotationThreshold` |
| `enableTokenFeatures`                                                    | `true`     | Off, the features that need words selected in the document are turned off                                                                                                                        |
| `allowNotClassifiedGroups`                                               | `true`     | Lets the reviewer pick the not-classified type for a group                                                                                                                                       |
| `supportNotClassifiedGroups`                                             | `false`    | Renders a dedicated "not classified" group for unassigned pages                                                                                                                                  |
| `customNotClassifiedLabel`                                               | —          | Overrides that group's label. Pass it already localized                                                                                                                                          |
| `disableShortcutsPanel`                                                  | `false`    | Hides the keyboard-shortcuts entry in the viewer                                                                                                                                                 |
| `showCreateNewDocTypeOption`                                             | `false`    | Offers "Create new document type" in the type picker; see `onCreateNewDocType`                                                                                                                   |

"Full station only" keys do nothing on `ClassificationForm` and `ClassificationDocumentViewer`.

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

| Prop                     | Fires when                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `onSubmit`               | The user pressed **Save**, or a `save` command submitted. `(request: CsSaveClassificationRequest, result?)`                 |
| `onSaveAsDraft`          | The user pressed **Save as draft**, or a draft `save` command ran. `(request: CsSaveClassificationAsDraftRequest, result?)` |
| `onReportException`      | The user reported the file as an exception. `(request: ICsSaveExceptionReportRequest)` — always yours to route              |
| `onSaveResult`           | A `save` command was answered: `ICsSaveResult`, `{ success, error? }`                                                       |
| `onLoaded`               | The classification and the document viewer have loaded. Once per document                                                   |
| `onDirtyChange`          | Unsaved changes appear or are cleared. A flag set by any edit — gate an "unsaved work" prompt on it                         |
| `onHasChangesChange`     | The classification differs structurally from the one loaded (group count, types, page counts, page positions)               |
| `onSplitClassifications` | The current split changed: `{ split: [{ documentTypeId, pageRange: '1-3,5' }] }`                                            |
| `onCreateNewDocType`     | The user asked to create a new document type (needs `options.showCreateNewDocTypeOption`); the creation flow is yours       |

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

Serve the **whole** contents of `node_modules/@uipath/du-classification-station-wc` at that URL — for Vite, copy it into `public/du-cs-wc` before `dev` and `build`. Without `du-assets/`, page rendering, thumbnails and translations 404 silently; without `media/`, `includeFonts` loads no fonts. Keep the staged copy out of git and in step with the version this package's types are built against (`1.0.0-rc.3`). pdf.js is not bundled into `main.js`: the element loads it from `du-assets/` at run time, and shows a load error with a _Retry_ button when it cannot.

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
  fetchCsDocumentArtifacts,
  joinDeploymentUrl,
  saveClassificationAsDraft,
  submitClassification,
  useCsDocumentArtifacts,
} from "@uipath/ui-widgets-classification-station";
import type {
  ClassificationDocumentViewerEventProps,
  ClassificationDocumentViewerProps,
  ClassificationFormProps,
  ClassificationStationEventProps,
  ClassificationStationProps,
  ClassificationStationWcConfig,
  CsArtifactsSource,
  CsArtifactsSourceOf,
  CsClassificationProps,
  CsCommonProps,
  CsContentValidationData,
  CsDocumentArtifacts,
  CsLinkProps,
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
  SaveClassificationResult,
  SplitClassification,
  SplitClassifications,
} from "@uipath/ui-widgets-classification-station";
```

`CsSaveClassificationRequest` and `CsSaveClassificationAsDraftRequest` are the web component's `ICsSaveClassificationRequest<'du'>` and `ICsSaveClassificationAsDraftRequest<'du'>`: this package reads and writes the Document Understanding representation only. The web component also takes an IXP classification (`IXPClassificationTaxonomy` + `IXPClassificationResult`); these widgets don't pass one yet.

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
