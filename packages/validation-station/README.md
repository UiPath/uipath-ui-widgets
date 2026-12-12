# @uipath/ui-widgets-validation-station

React component for the UiPath Document Understanding **Validation Station**, the screen where a reviewer checks and corrects the values extracted from a document, side by side with the document itself. Give it the output of an extraction and it fetches the document, shows it for review, and saves the reviewer's changes. It runs in any React app, typically a [Coded Action App](https://uipath.github.io/uipath-typescript/coded-action-apps/getting-started/) whose task includes a review step.

## Pick your path

![How documents get into the widgets: a Document Understanding workflow produces ContentValidationData, a Flow IXP extract node produces ProcessedDocument; either is sent as one payload or as individual inputs, to Validation Station or its subcomponents](https://raw.githubusercontent.com/UiPath/uipath-ui-widgets/develop/packages/validation-station/docs/assets/how-documents-get-in.svg)

Your workflow decides the contract:

- **A Document Understanding workflow** hands over the `ContentValidationData` that its _Create Document Validation Artifacts_ activity outputs (IntelligentOCR, DocumentUnderstanding.Activities). Pass it as `data`.
- **A Flow IXP extract node** hands over a `ProcessedDocument`. Pass it as `processedDocument`.

Then send it one of two ways, as in the diagram's middle column:

- **① One payload:** `sdk` + `data`, or `sdk` + `processedDocument`. The widget fetches the document and saves the review. The quick start below does this.
- **② Individual inputs:** pass `artifacts`, the pieces the widget would otherwise fetch: the taxonomy, the extraction result, the document's DOM and text, the document itself, and its customization info. To retrieve them, use the helpers `fetchDuDocumentArtifacts(sdk, data)` or `fetchProcessedDocumentArtifacts(sdk, processedDocument)`. Use this when you need to change the taxonomy or the extraction before the reviewer sees it, or when you already hold the artifacts. Saving the review is then up to you.

`ValidationStation` and its [subcomponents](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/validation-station-subcomponents.md) accept either contract, sent either way, except `BusinessRulesPanel` and `DocumentTypeField`, which apply only to the Document Understanding contract. Start with `ValidationStation`; reach for the subcomponents only when the standard screen does not fit your layout.

## Install

```bash
npm install @uipath/ui-widgets-validation-station @uipath/uipath-typescript react@^19.2.0 react-dom@^19.2.0
```

`@uipath/uipath-typescript` `>= 1.5.1` is required.

The widget brings `@uipath/du-validation-station-wc`, the web component it renders, at the version it is built for. With pnpm, see [Hosting in depth](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/hosting.md#staging-it).

The package is written in TypeScript. Its own types are exported from its root; the SDK's, such as `DuFramework.ContentValidationData`, come from `@uipath/uipath-typescript`.

## Host the web component

The widget renders the Validation Station web component, which is loaded at runtime from your app's own files. Three steps:

1. **Stage it.** Copy `node_modules/@uipath/du-validation-station-wc` into `public/du-vs-wc` before every `dev` and `build`. Take the [`stage-du-wc.mjs`](https://github.com/UiPath/uipath-typescript/blob/main/samples/document-validation-app/scripts/stage-du-wc.mjs) script from the samples as-is:

   ```json title="package.json"
   {
     "scripts": {
       "stage-du-wc": "node scripts/stage-du-wc.mjs",
       "predev": "npm run stage-du-wc",
       "prebuild": "npm run stage-du-wc"
     }
   }
   ```

2. **Load it once,** at startup, before rendering any widget:

   ```ts title="src/main.tsx"
   import { configureValidationStationWc } from "@uipath/ui-widgets-validation-station";

   configureValidationStationWc({ includeFonts: true }).catch((error) => {
     console.error("Validation Station web component failed to load", error);
   });
   ```

3. **Keep `public/du-vs-wc` out of git.** It is generated, and tens of megabytes.

The default location works for a Coded App and for a plain host alike. For another location, CSP and version skew, see [Hosting in depth](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/hosting.md).

## Quick start: a Coded Action App

A Document Understanding workflow raises a validation action, and Action Center opens your app on it. The app reads the task, renders the widget, and completes the task once the reviewer submits. This is a sketch; the [`action-app-with-document-validation`](https://github.com/UiPath/uipath-typescript/tree/main/samples/coded-action-apps/action-app-with-document-validation) sample is the full app, with loading state, error and draft messages, and theming.

```bash
npm install @uipath/coded-action-app
```

```tsx
import { UiPath } from "@uipath/uipath-typescript/core";
import { CodedActionApp } from "@uipath/coded-action-app";
import { ValidationStation } from "@uipath/ui-widgets-validation-station";

const sdk = new UiPath();
const app = new CodedActionApp();

// task = await app.getTask()
function Validation({ task }) {
  return (
    <ValidationStation
      sdk={sdk}
      data={task.data.contentValidationData}
      isReadonly={task.isReadOnly}
      options={{ hideReportAsExceptionButton: true }}
      onSubmit={(_request, result) => {
        // completeTask replaces the task's data: pass all of it back.
        if (result?.success) app.completeTask("Submit", task.data);
      }}
    />
  );
}
```

`new UiPath()` takes no configuration here: Action Center signs the app in. Outside it, see [As a standalone web app](#as-a-standalone-web-app).

The widget doesn't save an exception report for a Document Understanding document, so the sketch hides that button.

### From a Flow IXP extract node

Pass the `ProcessedDocument` instead of `data`, and complete the task with the validated document the widget hands back:

```tsx
<ValidationStation
  sdk={sdk}
  processedDocument={processedDocument}
  onSubmit={(_request, result) => {
    // The node downstream reads this document as its output. Complete with it
    // verbatim, even when result.success is false: a failed record write must
    // not block the review.
    if (result?.processedDocument) completeTask(result.processedDocument);
  }}
/>
```

The full IXP behaviour, from loading drafts to the record format, is in [Data sources](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/data-sources.md#ixp-processeddocument).

### As a standalone web app

Outside Action Center, construct the SDK with your external application and sign in first: `new UiPath({ baseUrl, orgName, tenantName, clientId, redirectUri, scope })`, then `await sdk.initialize()` inside an effect, since under OAuth it navigates to the identity provider and back. Serve `redirectUri` from the same app. The [`document-validation-app`](https://github.com/UiPath/uipath-typescript/tree/main/samples/document-validation-app) sample is a full inbox built this way.

## Saving

The widget's own action bar offers **Submit**, **Save as draft** and **Report as exception**. Each fires one callback, with the request the web component produced and, when the widget saved it itself (①), the outcome as `result`. The widget shows no success or error messages of its own: use `result` in the callback to show them to the reviewer.

| Callback            | With `sdk` + `data`, the widget…                                              | Left to you                                                                             |
| ------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `onSubmit`          | runs `ProcessExtractedData` and uploads to `ValidatedExtractionResultsPath`   | **Completing the task**, and only when `result.success` is true                         |
| `onSaveAsDraft`     | uploads the in-progress values; the next load opens on them                   | Telling the reviewer                                                                    |
| `onReportException` | does nothing for a DU document; records a rejection for a `ProcessedDocument` | For DU, persisting it yourself, or hiding the button with `hideReportAsExceptionButton` |

With ② (`artifacts`, no `sdk`), every callback carries only the request and the saving is yours; the exported `submitValidatedData` and `saveValidatedDataAsDraft` do what the widget would have. See [Data sources](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/data-sources.md#owning-the-round-trip).

**OAuth scopes.** The token needs `OR.Buckets` for a DU document, and `Traces.Api`, `OR.Buckets.Read` and `OR.Users.Read` for a `ProcessedDocument`. The app needs `OR.Tasks` to read and complete the task. In a Coded Action App, set them as `scope` in `uipath.json`, on an external application that grants them.

## Going further

- [Data sources and the round trip](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/data-sources.md): pre-fetched artifacts, loading and saving from your own code, and IXP documents in full.
- [Props, events and commands](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/events-and-commands.md): every prop and callback, setting and focusing values by path, the language list.
- [Customizing the component further](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/customizing.md): restyle the popover on a value's confidence indicator, or render your own.
- [Hosting in depth](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/hosting.md): the served folder's layout, `deploymentUrl`, fonts, CSP and version skew.
- [Troubleshooting](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/troubleshooting.md): symptoms and their usual causes.
- [Subcomponents](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/docs/validation-station-subcomponents.md): build your own layout from the fields form, table editor, document viewer, business rules and document type panels.
- [Upgrading](https://github.com/UiPath/uipath-ui-widgets/blob/develop/packages/validation-station/UPGRADING.md): what each web component release changed, and moving off `1.0.x`.
- Sample apps, each with setup steps, also in the [Sample Apps Gallery](https://uipath.github.io/uipath-typescript/samples/):

  | Sample                                                                                                                                                                                                     | What it shows                                                             |
  | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
  | [`coded-action-apps/action-app-with-document-validation`](https://github.com/UiPath/uipath-typescript/tree/main/samples/coded-action-apps/action-app-with-document-validation)                             | The quick start in full: `ValidationStation` as a Coded Action App        |
  | [`coded-action-apps/action-app-with-document-validation-subcomponents`](https://github.com/UiPath/uipath-typescript/tree/main/samples/coded-action-apps/action-app-with-document-validation-subcomponents) | The subcomponents in a custom layout, as a Coded Action App               |
  | [`document-validation-app`](https://github.com/UiPath/uipath-typescript/tree/main/samples/document-validation-app)                                                                                         | A standalone inbox of validation tasks, reviewed with `ValidationStation` |
  | [`document-validation-subcomponents-app`](https://github.com/UiPath/uipath-typescript/tree/main/samples/document-validation-subcomponents-app)                                                             | The same inbox, built from the subcomponents                              |

<!-- docs:ignore -->

## Development

See [CONTRIBUTING.md](https://github.com/UiPath/uipath-ui-widgets/blob/develop/CONTRIBUTING.md).

## License

MIT

<!-- /docs:ignore -->
