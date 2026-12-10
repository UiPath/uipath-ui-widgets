<div align="center">

# UiPath Document Understanding — Classification Station Web Component

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm](https://img.shields.io/npm/v/@uipath/du-classification-station-wc?logo=npm)](https://www.npmjs.com/package/@uipath/du-classification-station-wc)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Angular](https://img.shields.io/badge/Angular-DD0031?style=flat&logo=angular&logoColor=white)](https://angular.dev/)

[Install](#install) • [Usage](#usage--standalone-variant) • [React](#react) • [Persistent variant](#persistent-variant) • [Lazy loading](#lazy-loading)

A drop-in web component that renders the UiPath Document Understanding Classification Station inside any frontend project.

</div>

## About Classification Station

Classification Station is the human-in-the-loop **split and classify** step of a UiPath Document Understanding pipeline. It renders the pages of a file as thumbnails next to the original document and lets a reviewer confirm or correct how the classifier split that file into documents — dragging pages between groups, assigning a document type to each group, and optionally anchoring a group to an OCR reference. The confirmed classification is emitted to the host application on save, or routed to an exception flow when a document can't be processed.

It is the step *before* extraction. Its sibling, [`@uipath/du-validation-station-wc`](https://www.npmjs.com/package/@uipath/du-validation-station-wc), reviews the extracted field values of a document that has already been classified.

Learn more in the [UiPath Document Understanding docs](https://docs.uipath.com/activities/other/latest/document-understanding/present-classification-station).

<details>
<summary><strong>Table of contents</strong></summary>

- [About Classification Station](#about-classification-station)
- [Install](#install)
- [Usage — standalone variant](#usage--standalone-variant)
  - [1. Register the custom elements](#1-register-the-custom-elements)
  - [2. Mount the element](#2-mount-the-element)
  - [3. Wire up data and event handlers](#3-wire-up-data-and-event-handlers)
  - [Supplying an IXP classification](#supplying-an-ixp-classification)
  - [`dirty` vs `hasChanges`](#dirty-vs-haschanges)
  - [Updating the data inputs after mount](#updating-the-data-inputs-after-mount)
  - [Commands — save and discard from the host](#commands--save-and-discard-from-the-host)
- [Split layout — classification form + document viewer](#split-layout--classification-form--document-viewer)
- [Options](#options)
- [Customization options](#customization-options)
- [Document viewer options](#document-viewer-options)
- [React](#react)
  - [React 18](#react-18)
  - [React 19](#react-19)
- [Persistent variant](#persistent-variant)
- [Lazy loading](#lazy-loading)
- [Static assets](#static-assets)
- [Styles](#styles)
- [Fonts](#fonts)
  - [What is in it, and what is not](#what-is-in-it-and-what-is-not)
- [Versioning](#versioning)

</details>

## Install

```bash
# npm
npm install @uipath/du-classification-station-wc

# yarn
yarn add @uipath/du-classification-station-wc

# pnpm
pnpm add @uipath/du-classification-station-wc
```

The package's `fonts.css` carries the **Material Icons** font it needs, but
**not** the Apollo text fonts. Those are optional: add
[`@uipath/apollo-fonts`](https://www.npmjs.com/package/@uipath/apollo-fonts)
alongside it only if you want the UiPath typography and your app does not
already load it — see [Fonts](#fonts).

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Usage — standalone variant

The **standalone** variant (`<ui-du-classification-station-standalone-wc-element>`)
does not make any HTTP calls. The consumer provides all document data
as JS properties and handles save / draft / exception requests by
listening to events. This is the variant for external consumers — your
backend stays in control of all I/O.

### 1. Register the custom elements

Side-effect imports register the custom elements with the browser. Do
this once at app startup (or lazily, behind a route boundary — see
[Lazy loading](#lazy-loading) below).

```ts
import '@uipath/du-classification-station-wc/polyfills';
import '@uipath/du-classification-station-wc/main';
// Registers the component's theme CSS with the runtime (adopted into the
// component's shadow root — nothing is applied to your page). See Styles below.
import '@uipath/du-classification-station-wc/styles';
// Material Icons, so icons render as glyphs rather than their ligature text.
// Apollo text fonts are NOT in this package — see Fonts below.
import '@uipath/du-classification-station-wc/fonts.css';
```

### 2. Mount the element

```html
<ui-du-classification-station-standalone-wc-element id="cs"></ui-du-classification-station-standalone-wc-element>
```

### 3. Wire up data and event handlers

```ts
import type {
    IClassificationStationStandaloneWcElement,
    ICsSaveClassificationRequest,
    SplitClassifications,
} from '@uipath/du-classification-station-wc';

const el = document.querySelector<IClassificationStationStandaloneWcElement<'du'>>('#cs')!;

// Data inputs (object inputs must be JS properties, not HTML attributes).
el.dom                   = await fetchDocumentObjectModel();
el.text                  = await fetchText();
el.original              = await fetchOriginalAsBase64DataUrl();
el.docTypes              = (await fetchTaxonomy()).DocumentTypes;
el.classificationResults = await fetchClassification();  // `null` = unclassified

// Optional configuration.
el.theme             = 'light';  // any WcTheme: 'light', 'dark', 'light-hc', 'dark-hc', 'future-light', 'future-dark'
el.language          = 'en';
el.enableSaveAsDraft = true;

// User pressed Save — call YOUR backend. The element never does.
el.addEventListener('saveClassificationRequest', (e: CustomEvent<ICsSaveClassificationRequest<'du'>>) => {
    submitClassification(e.detail.documentId, e.detail.classification);
});

// The current split, as document type + compressed page range ('1-3,5') pairs.
el.addEventListener('splitClassifications', (e: CustomEvent<SplitClassifications>) => {
    console.log('Split:', e.detail.split);
});

// Assign the document id LAST. The element renders an idle screen until it arrives, so assigning
// it once everything else is in place mounts the station exactly once, with all its data ready —
// rather than mounting it empty and letting the inputs arrive underneath.
el.documentId = 'doc-123';
```

`dom` and `docTypes` are typed with the Document Understanding contracts
`DocumentEntity` and `DocumentTypeEntity`, imported from
`@uipath/uipath-typescript/document-understanding`. This package declares
`@uipath/uipath-typescript` as a peer dependency; it must be installed for
those two to resolve to anything other than `any`.

Three things are easy to get wrong:

- **Assign `documentId` last**, as above — see the comment in the snippet.
- **`docTypes` is the document-type array, not the taxonomy.** Pass
  `taxonomy.DocumentTypes`. Only an IXP taxonomy is passed whole — see
  [Supplying an IXP classification](#supplying-an-ixp-classification).
- **`classificationResults: null` is meaningful** — it loads an unclassified
  document, and is *not* the same as leaving the input unset, which keeps the
  element waiting for data.

### Supplying an IXP classification

The standalone station and the classification form element also accept a
classification in the IXP representation: `docTypes` as an
`IXPClassificationTaxonomy` (the JSON Schema of the result's `output`, whose
`documentTypeName` options are the document types, each name doubling as the
type's id) and `classificationResults` as an `IXPClassificationResult`. The
form of `docTypes` decides the representation, and `classificationResults`
must be in the same one, or the load fails. A malformed taxonomy fails the
load too.

```ts
el.docTypes              = await fetchIxpClassificationSchema();  // the whole schema, not an array
el.classificationResults = await fetchIxpClassification();
```

An `IXPClassificationResult` lists the documents of the file, in page order,
as `output.segments`: each a `documentTypeName` and a compressed 1-based
`pageRange` (`'1-3,5'`). Its `attribution` map, keyed by JSON Pointer
(`'/segments/0/documentTypeName'`), carries each segment's `confidence`; a
segment without an entry loads with confidence 0. A page range that names no
page, or two segments that claim the same page, fail the load.

The not-classified document type is off for an IXP document, whatever
`options` says, so a submit needs every group typed. Saves come back in the
IXP representation: `saveClassificationRequest`'s `classification` is an
`IXPClassificationResult` with every segment at confidence 1, and
`automaticClassificationResults` is `null`. A draft keeps each segment's
confidence (the loaded one, or 1 once edited) and saves a group with no
document type as `unused_group`. Declare the representation on the element's
type to narrow every input and emitted payload together:

```ts
const el = document.querySelector('#cs') as IClassificationStationStandaloneWcElement<'ixp'>;
el.addEventListener('saveClassificationRequest', (e) => submit(e.detail.classification.output));
```

A host that supplies only UiPath data declares `<'du'>` the same way, as the
other examples in this README do. Without a type argument the element accepts
and emits either representation, so a save's `classification` is
`IClassifierResultDTO | IXPClassificationResult` and needs narrowing on
`output` before it is read.

### `dirty` vs `hasChanges`

The element emits both, they are **not** the same signal, and neither is
derived from the other:

- **`dirty`** is a flag, set by any mutation routed through the station's
  dirtying path.
- **`hasChanges`** is a structural comparison against the classification as
  loaded (or last saved). It considers **only** the group count, each group's
  document type, each group's page count, and each page's index and
  index-in-group.

So assigning an OCR reference to a group sets `dirty` but leaves `hasChanges`
false. Gate an "unsaved work" prompt on `dirty`; gate a save button on whichever
matches your product.

### Updating the data inputs after mount

These are object inputs, and the component compares them by reference.
Mutating an object you already assigned has no effect — **assign a new
object** for an update to be picked up.

**Re-feeding `classificationResults` is destructive.** The loaded groups are
replaced wholesale, which discards any edits the reviewer has not saved and
resets the current selection. Persist pending edits before you re-feed.

Because of that, recreating the element is often the clearer option, and it
costs no more: call `forceDestroy()` if your variant has it, `remove()` the
element, then create a fresh one with the new inputs and re-attach your
event listeners. Defer this with `queueMicrotask` when the trigger is one of
the WC's own event handlers, so you are not destroying the element from
inside its own event dispatch. Either route loses unsaved edits, so save
first if they matter.

### Commands — save and discard from the host

A host with its own buttons drives the station through two command inputs,
as with `@uipath/du-validation-station-wc`. Each is an object compared by
reference, so **assign a new object for every command**.

- **`save`** (`ICsSaveCommand`) saves exactly as **Submit** does: the form is
  validated, then `saveClassificationRequest` fires. `{ validate: false }`
  saves a draft instead (`saveClassificationAsDraftRequest`). Every `save` is
  answered by a `saveResult` event (`ICsSaveResult`): `{ success: true }` once
  the save settles, or `{ success: false, error }` when it was refused
  (readonly, a save already in progress, an invalid form) or failed.
- **`discardChanges`** (`ICsDiscardChangesCommand`) with `{ value: true }`
  discards every unsaved change, behind the same confirmation dialog as
  **Discard**.

Hiding the station's own buttons with `options.hideSubmitButton` /
`hideDiscardButton` does not turn the commands off. Wait for the `loaded`
event before sending one: it fires once per document, when the classification
has loaded (in the full station, once the document viewer is ready too).

```ts
el.addEventListener('saveResult', (e: CustomEvent<ICsSaveResult>) => {
    if (!e.detail.success) {
        showError(e.detail.error);
    }
});
el.save = { validate: true };
```

### Following every change — `resultChanged`

Set `options.emitResultChanges` to `true` and the standalone station and the
classification form emit `resultChanged` once the classification loads and
again on every change to it. The detail is the classification as
**Save as draft** would send it, in the representation it was loaded in —
`IClassifierResultDTO`, or `IXPClassificationResult` for an IXP taxonomy. A
change that leaves it the same, such as selecting another group, does not
emit. The cloud element does not emit it.

```ts
el.options = { ...el.options, emitResultChanges: true };
el.addEventListener('resultChanged', (e: CustomEvent<ClassificationResultOf<'du'>>) => {
    saveDraft(e.detail);
});
```

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Split layout — classification form + document viewer

When your page lays out the classification panel and the document itself, use the
station's two halves as separate elements instead of the full station:

| Element | Shows |
| --- | --- |
| `<ui-du-classification-form-standalone-wc-element>` | the page groups, their document types and the save actions |
| `<ui-du-classification-document-viewer-standalone-wc-element>` | the document, with its page thumbnails, selection and search |

Give both the same `instance-id` **attribute before they connect**, and they behave as one
station: selecting a group or a page scrolls the viewer, a group's reference highlights in
the viewer, words selected in the viewer can become a group's reference, pages moved in the
form reorder the viewer, and the viewer's thumbnails show in the form.

```ts
import type {
    IClassificationFormStandaloneWcElement,
    IClassificationDocumentViewerStandaloneWcElement,
} from '@uipath/du-classification-station-wc';

const form = document.createElement('ui-du-classification-form-standalone-wc-element') as IClassificationFormStandaloneWcElement<'du'>;
const viewer = document.createElement('ui-du-classification-document-viewer-standalone-wc-element') as IClassificationDocumentViewerStandaloneWcElement;
form.setAttribute('instance-id', 'doc-123');
viewer.setAttribute('instance-id', 'doc-123');

form.dom = dom;
form.docTypes = taxonomy.DocumentTypes;
form.classificationResults = classificationResults;
form.customizationInfo = customizationInfo;
viewer.dom = dom;
viewer.text = text;
viewer.original = original;

form.addEventListener('saveClassificationRequest', e => save(e.detail));

leftPane.appendChild(form);
rightPane.appendChild(viewer);
form.documentId = 'doc-123';
viewer.documentId = 'doc-123';
```

- **The form takes the classification data and emits every event of the standalone
  station**, save requests included. The viewer never saves; it emits `ready`,
  `currentPageChange` and `pageCountChange`.
- **Each element applies its own `customizationInfo`**, as the Validation Station
  elements do, so give a linked pair the same one. With `EnablePageReordering` on, a linked
  viewer waits for the form's page order before showing pages.
- **Connect the viewer first**, or both in one synchronous block. Each keeps its own state
  and they stay in sync by reacting to the same events, so nothing is replayed: the form
  loads as soon as it connects and sends its page order once, and a viewer connected after
  that never finishes loading. A viewer connected first simply waits for the form.
  `instance-id` is read once, at creation.
- **Remount with a fresh `instance-id`.** A removed element is torn down only shortly after
  it disconnects and answers its id until then, so a new pair mounted with the same id right
  away can receive the old pair's data.
- **Keyboard shortcuts work where the focus is.** The form's shortcuts (next group, split,
  save, …) answer keys pressed inside the form, the viewer's (zoom, rotate, `?`) keys pressed
  inside the viewer. The same holds for several stations on one page: each answers only its own.
- Either element works alone: the form shows each page as a blank page tile instead of a thumbnail, and
  the viewer uses its own `customizationInfo` and shows pages in document order.
- Both have persistent variants (`…-persistent-element`) with `forceDestroy()`.

Full contracts: `IClassificationFormStandaloneWcElement`,
`IClassificationDocumentViewerStandaloneWcElement` and their event maps in `types.d.ts`.

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Options

`options` (typed `IClassificationStationOptions`) is one JS property that holds
the element's display and behaviour settings. Every key is optional; unset, the
element keeps its default. Assign a new object to change it. All four elements
take it — the cloud and standalone stations, the classification form and the
document viewer — and each ignores the keys that do not apply to it.

| Key | Applies to | Effect |
|---|---|---|
| `hideSubmitButton` | stations, form | Hides the Submit button and turns off its keyboard shortcut. |
| `hideDiscardButton` | stations, form | Hides the Discard button and turns off its keyboard shortcut. |
| `hideReportAsExceptionButton` | stations, form | Hides the Report as exception button and turns off its keyboard shortcut. |
| `classificationSectionPosition` | stations | `'left'` (default) or `'right'`: the side the classification area starts on. A side the user switched to wins, while user preferences are on. |
| `enableUserPreferences` | stations | `false` stops reading and saving the panel side, the panel width and the keyboard-shortcuts toggle in browser storage. Default `true`. |
| `userPreferencesKeySuffix` | stations | Appended to every preference storage key, so separate hosts keep separate preferences. |
| `defaultClassificationAreaPercentage` | stations | Starting width of the classification area, as a percentage of the component, kept within 30-80%. Wins over `defaultClassificationAreaWidth`; a width the user dragged wins over both. |
| `defaultClassificationAreaWidth` | stations | Starting width in pixels, kept within 30-80% of the component. |
| `documentViewerOptions` | stations, viewer | The document viewer's configuration — see [Document viewer options](#document-viewer-options). |
| `enableTokenFeatures` | all | `false` turns off the features that need words selected in the document. Default `true`. |
| `enableDocumentReferences` | all | `false` hides the document-type references, turns off their keyboard shortcuts, and turns drag and area selection off as `documentViewerOptions.disableSelection` does. References in the input are kept in the saved classification and move with their pages. They are also hidden while `enableTokenFeatures` is `false`. Default `true`; always `false` for an IXP document. |
| `disableShortcutsPanel` | stations, viewer | Hides the keyboard-shortcuts entry in the document viewer. |
| `allowNotClassifiedGroups` | stations, form | `false`: the not-classified document type cannot be picked for a group. Default `true`. |
| `supportNotClassifiedGroups` | stations, form | Renders a dedicated "not classified" group for unassigned pages. |
| `showCreateNewDocTypeOption` | stations, form | Offers "Create new document type" in the type picker; the element only emits `createNewDocType`. |
| `customNotClassifiedLabel` | stations, form | Overrides the label of the not-classified document type. |
| `emitResultChanges` | standalone station, form | Emits `resultChanged` on load and on every change to the classification. The cloud element ignores it. Default `false`. |

```ts
el.options = {
    hideReportAsExceptionButton: true,
    classificationSectionPosition: 'right',
    defaultClassificationAreaPercentage: 40,
};
```

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Customization options

`customizationInfo` carries the element's customization payload. The package
exports its shape as `ICustomizationInfoDTO`, and the flags below live under
its `FeatureCustomization` member, typed `IFeatureCustomization`. Unset, or
`{ FeatureCustomization: null }`, every flag is off.

| Flag | Effect |
|---|---|
| `EnablePageReordering` | When `true`, the reviewer can drag pages between classified groups. The document viewer's text-view toggle is hidden while it is on. |
| `DisableKeyboardShortcuts` | When `true`, turns the keyboard shortcuts off for every user, overriding the setting a user picks in the keyboard-shortcuts dialog: the station's shortcuts stop responding, their hints are hidden, and the document viewer menu drops its "Show available keyboard shortcuts" entry. Inside the document viewer, the toolbar hints, the search box's Enter navigation and the Alt+−, Alt++ and Alt+0 zoom keys still work. Omitted or `false`, each user's own setting applies. |

```ts
el.customizationInfo = {
    FeatureCustomization: { EnablePageReordering: true },
};
```

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Document viewer options

`options.documentViewerOptions` (typed `DocumentViewerOptions`) configures the
embedded document viewer. It is the same object the Validation Station
elements take as `options.documentViewerOptions` and
[`@uipath/du-document-viewer-wc`](https://www.npmjs.com/package/@uipath/du-document-viewer-wc)
takes as `options`, so one configuration drives all of them. Every member is
optional; unset, the viewer is unchanged. Assign a new object to change it.

| Option | Effect |
|---|---|
| `floatingButtonsOptions.hideTextView` | Hides the image/text view toggle. It is always hidden while `EnablePageReordering` is on. |
| `floatingButtonsOptions.hideInteractionTypeButton` | Hides the "Selection mode" button. It is always hidden when `options.enableTokenFeatures` is `false`. |
| `floatingButtonsOptions.hideSearch` | Hides the in-document search. It is always hidden when `options.enableTokenFeatures` is `false`. |
| `floatingButtonsOptions.defaultInteractionType` | The selection mode the viewer starts in: `'Tokens'` (default), `'Area'`, `'UserChoice'` or `'Text'`. The user can still switch. |
| `floatingButtonsOptions.hideSwitchPanelSidesButton` | Removes "Switch panel sides" from the viewer's menu. |
| `floatingButtonsOptions.hideKeyboardShortcutsButton` | Removes "Show available keyboard shortcuts" from the viewer's menu. The `?` shortcut still opens the dialog; `options.disableShortcutsPanel` or `DisableKeyboardShortcuts` turn it off. |
| `floatingButtonsOptions.showDownloadButton` | Adds "Download document" to the viewer's menu, which saves the original file the viewer was given. Off by default. |
| `floatingButtonsOptions.hideExtractedTokensToggle` | Removes the menu entry that shows or hides the extracted tokens, and turns off its keyboard shortcut. |
| `floatingButtonsOptions.hideLanguageSelect` | Hides the language dropdown. |
| `floatingButtonsOptions.hideZoom` | Hides the zoom-in, zoom-out and reset-zoom buttons, and turns off their keyboard shortcuts. Ctrl + mouse wheel still zooms. |
| `floatingButtonsOptions.hideRotate` | Hides the rotate-page button, and turns off its keyboard shortcut. Pages still auto-rotate per `autoRotationThreshold`. |
| `floatingButtonsOptions.hidePageNavigation` | Hides the page navigator. The user can still scroll through the pages. |
| `autoRotationThreshold` | Rotates a page automatically when more than this share of its sections, in (0, 1], is detected as rotated. Default `0.7`. |
| `disableSelection` | Turns word and area selection off, and hides the "Selection mode" button. The reviewer can then no longer pick a group's reference from the document. |
| `documentName` | The name of the document, such as `invoice.pdf`. "Download document" saves the file under this name. Folders and the characters a file system rejects are removed, and the extension of the file's type is added when the name does not end with it. Default `document.<ext>`. |

With both menu entries removed, the menu button is hidden too.

```ts
el.options = {
    documentViewerOptions: {
        floatingButtonsOptions: { hideSwitchPanelSidesButton: true, defaultInteractionType: 'Area' },
    },
};
```

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## React

### React 18

In React 18, complex object props must be set via a `ref` as JS
properties — React 18 serialises JSX props to HTML attributes and
Angular Elements cannot deserialise object JSON. Scalar inputs
(`theme`, `language`, `is-readonly`, …) work directly as JSX
attributes.

```tsx
import { useEffect, useRef } from 'react';
import type {
    IClassificationStationStandaloneWcElement,
    IClassifierResultDTO,
    ICsSaveClassificationRequest,
} from '@uipath/du-classification-station-wc';
import type {
    DocumentEntity,
    DocumentTypeEntity,
} from '@uipath/uipath-typescript/document-understanding';

import '@uipath/du-classification-station-wc/polyfills';
import '@uipath/du-classification-station-wc/main';
import '@uipath/du-classification-station-wc/styles';
import '@uipath/du-classification-station-wc/fonts.css';
// Only if you want the UiPath typography and your app does not already load it:
import '@uipath/apollo-fonts/font.css';

export function ClassificationStation(props: {
    documentId: string;
    dom: DocumentEntity;
    text: string;
    original: string;
    docTypes: DocumentTypeEntity[];
    classificationResults: IClassifierResultDTO | null;
    onSave: (req: ICsSaveClassificationRequest<'du'>) => void;
}) {
    const ref = useRef<IClassificationStationStandaloneWcElement<'du'> | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.dom                   = props.dom;
        el.text                  = props.text;
        el.original              = props.original;
        el.docTypes              = props.docTypes;
        el.classificationResults = props.classificationResults;
        el.documentId            = props.documentId;

        const handler = (e: CustomEvent<ICsSaveClassificationRequest<'du'>>) => props.onSave(e.detail);
        el.addEventListener('saveClassificationRequest', handler);
        return () => el.removeEventListener('saveClassificationRequest', handler);
    }, [props]);

    return (
        <ui-du-classification-station-standalone-wc-element
            ref={ref}
            theme="light"
            is-readonly={false}
        />
    );
}
```

### React 19

React 19 supports passing complex object props directly as JSX
attributes. Refs become optional for static data:

```tsx
<ui-du-classification-station-standalone-wc-element
    documentId={documentId}
    dom={dom}
    text={text}
    original={original}
    docTypes={docTypes}
    classificationResults={classificationResults}
    theme="light"
/>
```

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Persistent variant

If your app moves the element through portals or tab switches, use the
persistent variant — it suppresses `disconnectedCallback()` so the
internal Angular state survives detachments. **Always call
`forceDestroy()`** when permanently removing the element to avoid
memory leaks.

```html
<ui-du-classification-station-standalone-wc-persistent-element></ui-du-classification-station-standalone-wc-persistent-element>
```

```ts
import type { IPersistentClassificationStationStandaloneWcElement } from '@uipath/du-classification-station-wc';

const el = document.querySelector<IPersistentClassificationStationStandaloneWcElement>('#cs');
el?.forceDestroy();
```

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Lazy loading

The bundle is non-trivial (several MB). If your app loads the WC
conditionally, defer the side-effect imports behind a dynamic
`import()` so the bundler can split it off:

```ts
async function showClassificationStation() {
    await Promise.all([
        import('@uipath/du-classification-station-wc/polyfills'),
        import('@uipath/du-classification-station-wc/main'),
        import('@uipath/du-classification-station-wc/styles'),
        import('@uipath/du-classification-station-wc/fonts.css'),
    ]);
    // …mount the element.
}
```

The `styles` entry carries the full theme (a large CSS payload as a JS string),
so deferring it alongside `main` keeps all of it out of your initial bundle.

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Static assets

The WC loads runtime assets (pdf.js scripts, cmaps and wasm decoders,
and translations) from a sibling `du-assets/` directory at runtime,
resolved relative to where the WC's main bundle is served via
`import.meta.url`.

**`du-assets/` must be deployed at the same path level as your output
bundle.** Nothing fails at build time if it is missing — the failure
surfaces at runtime, and quietly: the requests 404 and the component
carries on, with unrendered pages, no page thumbnails, or untranslated
labels.

How you deploy it depends on how you serve the WC:

- **If your bundler inlines the WC into your app bundle** (typical
  npm consumers): copy
  `node_modules/@uipath/du-classification-station-wc/du-assets/` to your
  dist root as a post-build step. Most bundlers have an asset-copy
  plugin (Vite `publicDir`, webpack `CopyPlugin`,
  `rollup-plugin-copy`, Angular `assets` array).
- **If you load `main.js` as a separate browser bundle** (e.g.
  `<script type="module" src="…/main.js">`): make sure your CDN or
  static host serves the package's `du-assets/` folder alongside.

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Styles

The component's Material/Apollo theme is **adopted into its shadow
root** — it never styles your page. The `styles` side-effect entry:

```ts
import '@uipath/du-classification-station-wc/styles';
```

registers the theme CSS with the component's runtime; each component
instance then adopts it as a constructed stylesheet inside its own
shadow root. Import it before mounting the first element (alongside
`main`, as in the snippets above).

**Do not link or import the package's raw `styles.css` into your
document.** It is the same CSS, but applied at document level it is not
inert: it carries Angular Material core/density tokens and theme rules
scoped to generic classes (`.apollo-design`, `.mat-*`) that will restyle
a host app using Angular Material or Apollo. `styles.css` remains in the
package for deployments that serve the WC as a separate browser bundle
(there the component fetches it automatically from alongside `main.js` —
no import needed at all).

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Fonts

The component uses Material Icons and Apollo text fonts (Poppins /
Noto Sans / Inconsolata). Import the package's `fonts.css` once, at app
startup:

```ts
import '@uipath/du-classification-station-wc/fonts.css';
```

It has to apply at the **document (light-DOM) scope**, as a plain CSS
side-effect import does: `@font-face` is ignored inside a shadow root,
so it cannot travel with the component's theme (see [Styles](#styles))
and a rule you scope into the shadow tree yourself will not take effect.

If you serve `main.js` as a separate browser bundle instead of importing
it through a bundler (see [Static assets](#static-assets)), link the file
and serve its sibling `media/` directory alongside:

```html
<link rel="stylesheet" href="…/fonts.css">
```

### What is in it, and what is not

This package's `fonts.css` carries **Material Icons only** — the two
`@font-face` rules and ~280 kB of binaries. Without it every icon
renders as its ligature text (`menu`, `close`, …), so it is the one
font the component genuinely cannot do without.

**The Apollo text fonts are deliberately not included, and most consumers
will not want them.** They are tens of megabytes, a UiPath-styled host
already loads them, and without them the component's text simply inherits
whatever font stack your app already uses — which is usually the point of
embedding it. Nothing breaks either way.

Add them only if you specifically want the UiPath typography and your app
does not already load it:

```sh
npm install @uipath/apollo-fonts
```

```ts
import '@uipath/apollo-fonts/font.css';
```

That file already contains Material Icons, so you can drop the
`fonts.css` import if you use it.

> **Loading the WC from a deployment URL instead?** The UiPath-hosted
> deployment is built differently: the `fonts.css` served there carries
> the full Apollo set. `loadClassificationStationWebComponent(document, url, { includeFonts: true })`
> from [`@uipath/du-utils`](https://www.npmjs.com/package/@uipath/du-utils)
> links it for you. The option works the same way against a base you
> assemble from this package — you just get the icons-only file.

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>

## Versioning

This package follows semantic versioning. See `CHANGELOG.md` for
release notes.

<div align="right">

[↑ Back to top](#uipath-document-understanding--classification-station-web-component)

</div>
