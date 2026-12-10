<div align="center">

# UiPath Document Understanding — Document Viewer Web Component

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm](https://img.shields.io/npm/v/@uipath/du-document-viewer-wc?logo=npm)](https://www.npmjs.com/package/@uipath/du-document-viewer-wc)

A drop-in web component that renders a UiPath Document Understanding document — its pages, its
text, or both — inside any frontend project.

</div>

## About the document viewer

This is the document viewer of UiPath Document Understanding's Validation Station and
Classification Station, as an element of its own. It renders a digitized document, lets the user
search it, zoom, rotate pages and select words or areas, highlights a content reference, and reports
the user's selection as a content reference — the same shape an extracted value's `Reference` has.

It holds no extraction or classification data and calls no service of its own: it fetches only a `document` URL the host gives it. Use it on its own as a
document preview, or next to other elements, such as the fields form of
[`@uipath/du-validation-station-wc`](https://www.npmjs.com/package/@uipath/du-validation-station-wc),
and wire them together in your host.

`@uipath/du-validation-station-wc` has a viewer of its own,
`<ui-du-document-viewer-standalone-wc-element>`. Use that one when the viewer must link to another
element of that package through `instance-id`, or highlight fields from a taxonomy and an
extraction result.

## Install

```bash
npm install @uipath/du-document-viewer-wc
```

`dom` and the reference inputs are typed with the Document Understanding contracts
`DocumentEntity` and `ResultsContentReference`, imported from
`@uipath/uipath-typescript/document-understanding`. The package declares
`@uipath/uipath-typescript` as a peer dependency; install it for those types to resolve to
anything other than `any`.

## Usage

### 1. Register the custom element

```ts
import '@uipath/du-document-viewer-wc/polyfills';
import '@uipath/du-document-viewer-wc/main';
// Pre-registers the theme the element adopts into its shadow root.
import '@uipath/du-document-viewer-wc/styles';
// Material Icons. Without it every icon renders as its ligature text.
import '@uipath/du-document-viewer-wc/fonts.css';
```

### 2. Mount the element

```html
<ui-du-document-viewer-wc-element id="viewer"></ui-du-document-viewer-wc-element>
```

### 3. Assign the document and listen to it

Object inputs must be assigned as JS properties, not HTML attributes.

```ts
import type {
    DocumentViewerSelection,
    IDocumentViewerWcElement,
} from '@uipath/du-document-viewer-wc';

const viewer = document.querySelector<IDocumentViewerWcElement>('#viewer')!;

viewer.dom = await fetchDocumentObjectModel();     // optional for a PDF; see "Without a dom"
viewer.document = await fetchOriginalAsDataUrl();  // enables the page view
viewer.text = await fetchText();                   // enables the text view; needs dom

viewer.addEventListener('ready', () => {
    viewer.goToPage = { target: 2 };               // a new object for every navigation
});

viewer.addEventListener('referenceSelect', (e: CustomEvent<DocumentViewerSelection>) => {
    console.log('selected', e.detail.text, e.detail.reference);
});

// Highlight and scroll to a content reference, e.g. an extracted value's Reference.
viewer.highlightReference = extractionResult.ResultsDocument.Fields[0].Values[0].Reference;

// Mark every extracted value, as Validation Station does.
viewer.passiveReferences = extractionResult.ResultsDocument.Fields
    .flatMap(field => field.Values.map(value => value.Reference));
```

### Inputs

| Property | Type | Notes |
|---|---|---|
| `dom` | `DocumentEntity` | The digitized document. Required, except when `document` is a PDF; see [Without a dom](#without-a-dom). |
| `document` | `string \| { url: string; authToken?: string; password?: string } \| ArrayBuffer \| Uint8Array \| Blob \| { data: ArrayBuffer \| Uint8Array \| Blob; password?: string }` | The original document; enables the page view. See [The document](#the-document). |
| `text` | `string` | The document text. Enables the text view. |
| `options` | `DocumentViewerOptions` | Which controls show and how selection behaves; see [Options](#options). |
| `clickableHighlights` | `boolean` | Default `false`. When set, a click on a highlighted reference in the page view fires `referenceClick`, and the pointer turns into a hand over passive highlights. With `disableSelection` also set, the click keeps `highlightReference` instead of clearing it. The text view is not covered. Also the `clickable-highlights` attribute. |
| `referenceScale` | `number` | Unset by default: boxes are in the page's own units. When set, the boxes of `highlightReference`, `passiveReferences` and `outlineReference` are on a grid of that many units across each page and down it, so you need no page size. With `1000`, the box `[100, 250, 500, 20]` starts a tenth of the page from the top and a quarter from the left, and is half the page wide. `referenceSelect` reports on the same grid, with the scale as `PageWidth` and `PageHeight`. Anything but a number above 0 leaves it unset. Also the `reference-scale` attribute. |
| `highlightReference` | `ResultsContentReference \| null` | Highlights and scrolls to it; `null` clears the highlight. |
| `passiveReferences` | `readonly ResultsContentReference[] \| null` | Draws a passive highlight, e.g. every extracted value. The user can hide it from the viewer menu, unless `hideExtractedTokensToggle` is set. |
| `outlineReference` | `ResultsContentReference \| null` | Outlines it, e.g. the value the user hovers in another element; `null` clears the outline. |
| `goToPage` | `GoToPage` | Navigates to `target`: a 1-based page number, clamped to the document, or `'next'`, `'previous'`, `'first'` or `'last'`. `behavior` defaults to `'instant'`. Assign a new object for every navigation; assigned before `ready`, it waits until then. |
| `theme` | `'light' \| 'dark' \| 'light-hc' \| 'dark-hc' \| 'future-light' \| 'future-dark'` | Default `'light'`; `future-*` are the Apollo Modern themes. |
| `language` | `string` | A BCP-47 code. Default `'en'`. |

### The document

`document` takes the original file in whichever form the host has it. In the object forms, `?` marks
an optional field:

| Form | Notes |
|---|---|
| Data URL | A base64 `data:` URL, PDF or image. |
| http(s) URL | Fetched by the viewer. The server must allow the page's origin (CORS). |
| `{ url: string; authToken?: string; password?: string }` | An http(s) or `blob:` URL that needs a bearer token, a password, or both: the viewer sends `Authorization: Bearer <authToken>` when it downloads `url`, for display and for "Download document", and opens a password-protected PDF with `password`. |
| `blob:` URL | A URL from `URL.createObjectURL`; the host revokes it. |
| `ArrayBuffer` or `Uint8Array` | A PDF's bytes. The element works on a copy, so the host's buffer stays usable. |
| `{ data: ArrayBuffer \| Uint8Array \| Blob; password?: string }` | A PDF's bytes or a `Blob`, with the password that opens it when it is password-protected. |
| `Blob` or `File` | A PDF, or an image when its `type` starts with `image/`. A PDF is read as bytes, so a host CSP that leaves `blob:` out of `connect-src` does not block it; an image gets an object URL the element revokes when `document` changes or the element is destroyed. |

A `blob:` or http(s) URL is downloaded once, in full, before the first page renders, and read
as the type its response names: an image for `image/*`, a PDF otherwise. A URL with no file
extension, such as a presigned storage URL, works as it is. Without a `dom`, only a PDF renders,
and an image data URL or an image `Blob` shows nothing.

```ts
// A PDF from a storage bucket that needs a token.
viewer.document = {
    url: 'https://storage.example.com/buckets/42/files/invoice',
    authToken: accessToken,
};

// A file the user picked.
viewer.document = fileInput.files[0];

// Bytes the host already holds.
viewer.document = await response.arrayBuffer();

// A password-protected PDF whose password the host knows.
viewer.document = {
    data: await response.arrayBuffer(),
    password: documentPassword,
};
```

#### Password-protected PDFs

A password-protected PDF opens with the `password` that comes with `document`. With no password,
or a wrong one, the element shows a password form in place of the document: a password field,
with a button that shows what was typed, and an Open button. The form stays up while the typed
password is tried; a wrong one clears the field and shows "Incorrect password". The element opens
the document with what the user types, and forgets that password when `document` changes. Asking for a password is not a load
error, so `loadError` does not fire.

### Without a dom

A PDF renders with `document` alone, in any of the forms above. The element reads the pages
from the PDF itself, so it has none of the words a `dom` carries:

- The text view and the search are hidden, even when `text` is set.
- Selecting in `'Tokens'` mode selects nothing; `'Area'` selection still works and reports the
  area in `referenceSelect`.
- `highlightReference`, `passiveReferences` and `outlineReference` draw their boxes as areas.
- Pages are measured in PDF points (1/72 inch), and boxes in and out are read in those units,
  unless `referenceScale` is set. A
  `dom` can use another scale, such as 150 DPI for a scanned document, and boxes taken from it,
  or from an extraction of it, then land in the wrong place: pass that `dom` with them.
- A PDF the element cannot read shows a load error with a Retry button.

Any other file, and the text view, still need a `dom`: without one, nothing renders.

### Events

| Event | `detail` | Fires when |
|---|---|---|
| `ready` | `boolean` | The document is rendered. |
| `pageCountChange` | `number` | The document is rendered; the page count. |
| `currentPageChange` | `number` | Another page comes into view, and once with the initial page as the document loads; 1-based. |
| `textModeChange` | `boolean` | The user switches to the text view (`true`) or back. |
| `goToPageResult` | `GoToPageResult` | A `goToPage` command finished; `pageNumber` is the page it reached, or `-1` when it failed. |
| `referenceSelect` | `DocumentViewerSelection` | The user selects words, or clears the selection. |
| `referenceClick` | `DocumentViewerReferenceClick` | With `clickableHighlights` set, the user clicks a highlighted word. `detail.reference` is the `highlightReference`, or one of the `passiveReferences`, as you assigned it. Where they overlap, `highlightReference` wins. A drag is not a click. The text view fires no `referenceClick`. |
| `switchPanelSides` | — | The user asks to move the viewer to the other side of your layout. The element does not move itself. |
| `saveDocumentFailed` | — | The user's "Download document" menu action could not save a copy of `document`. Unrelated to loading `document` for display. The element shows no message; tell the user yourself. |
| `loadError` | `DocumentViewerLoadError` | `document` could not be loaded for display: its download failed, or it is not a file the viewer can read. `detail` is `{ message }`, such as `HTTP 404`, for your logs, not for display. Fires on every failed load, Retry included. The element shows the error with a Retry button itself. A password-protected PDF does not fire it either: the element shows its password form. An image that cannot be decoded does not fire it: its page shows an error of its own, as a PDF page that fails to render does. |

### Options

`options` is the same `DocumentViewerOptions` object the Validation Station elements take as
`options.documentViewerOptions` and the Classification Station element takes as
`documentViewerOptions`, so one configuration drives all of them. Every member is optional. Assign
a new object to change it.

| Option | Effect |
|---|---|
| `floatingButtonsOptions.hideTextView` | Hides the image/text view toggle. The toggle shows only when both `document` and `text` are set. |
| `floatingButtonsOptions.hideInteractionTypeButton` | Hides the "Selection mode" button. |
| `floatingButtonsOptions.defaultInteractionType` | The selection mode the viewer starts in: `'Tokens'` (default), `'Area'`, `'UserChoice'` or `'Text'`. The user can still switch. |
| `floatingButtonsOptions.hideSearch` | Hides the in-document search. It is always hidden while `dom` is unset. |
| `floatingButtonsOptions.hideZoom` | Hides the zoom-in, zoom-out and reset-zoom buttons, and turns off their keyboard shortcuts. Ctrl + mouse wheel still zooms. |
| `floatingButtonsOptions.hideRotate` | Hides the rotate-page button, and turns off its keyboard shortcut. Pages still auto-rotate per `autoRotationThreshold`. |
| `floatingButtonsOptions.hidePageNavigation` | Hides the page navigator. The user can still scroll, and `goToPage` still navigates. |
| `floatingButtonsOptions.hideKeyboardShortcutsButton` | Removes "Show available keyboard shortcuts" from the viewer's menu. The `?` shortcut still opens the dialog. |
| `floatingButtonsOptions.hideSwitchPanelSidesButton` | Removes "Switch panel sides" from the viewer's menu, so `switchPanelSides` no longer fires. |
| `floatingButtonsOptions.hideExtractedTokensToggle` | Removes the menu entry that shows or hides the `passiveReferences` highlight. The entry appears only while `passiveReferences` is non-empty. |
| `floatingButtonsOptions.showDownloadButton` | Adds "Download document" to the viewer's menu, which saves the `document` the element was given. Off by default; the entry appears only while `document` is set. |
| `autoRotationThreshold` | Rotates a page automatically when more than this share of its sections, in (0, 1], is detected as rotated. Default `0.7`. |
| `disableSelection` | Turns word and area selection off, and hides the "Selection mode" button. |
| `documentName` | The name of the document, such as `invoice.pdf`. "Download document" saves the file under this name. Folders and the characters a file system rejects are removed, and the extension of the file's type is added when the name does not end with it. Default `document.<ext>`. |

With every menu entry removed, the menu button is hidden too. The element takes no
`customizationInfo`, so its keyboard shortcuts cannot be turned off.

```ts
viewer.options = {
    floatingButtonsOptions: { hideSwitchPanelSidesButton: true, hideSearch: true },
    disableSelection: true,
};
```

### Highlight styles

Set these CSS custom properties on the element to restyle the highlights in the page view. Each
one you leave unset keeps the default. The text view keeps its own look.

| Property | Default | Draws |
|---|---|---|
| `--document-viewer-highlight-color` | `rgb(162, 0, 0)` | The outline of `highlightReference`. |
| `--document-viewer-highlight-width` | `4px` | Its outline width. |
| `--document-viewer-highlight-fill` | `transparent` | Its fill. |
| `--document-viewer-passive-color` | `transparent` | The outline of `passiveReferences`. |
| `--document-viewer-passive-width` | `0px` | Its outline width. |
| `--document-viewer-passive-fill` | `rgba(56, 198, 244, 0.3)` | Its fill. |

```css
ui-du-document-viewer-wc-element {
    --document-viewer-passive-color: #0067df;
    --document-viewer-passive-width: 2px;
}
```

## Linking it to the Validation Station elements

```ts
const form = document.querySelector('ui-du-fields-form-standalone-wc-element')!;

form.addEventListener('fieldValueSelected', e => {
    viewer.highlightReference = e.detail.FieldValue?.Reference ?? null;
});
```

## React

- **React 18** sets JSX props as attributes: assign the object inputs (`dom`, `options`,
  `highlightReference`, `passiveReferences`, `outlineReference`, `goToPage`) through a `ref`, in
  an effect.
- **React 19** sets them as properties, so they can be JSX props.

The JSX prop type is `IDocumentViewerWcJsxProps`.

## Persistent variant

If your host moves the element through portals or tab switches, use
`<ui-du-document-viewer-wc-persistent-element>`: it keeps its state across DOM detachment. Call
`forceDestroy()` when you remove it for good, or it leaks.

## Static assets

The element loads pdf.js, its character maps and decoders, and its translations from a sibling
`du-assets/` directory. Deploy `du-assets/` next to the bundle, or rendering and translations
silently fail.

## Fonts

`fonts.css` carries Material Icons only. The element inherits your page's font unless you load the
UiPath typography from [`@uipath/apollo-fonts`](https://www.npmjs.com/package/@uipath/apollo-fonts)
yourself. `@font-face` rules are ignored inside a shadow root, so fonts must load in your document.

## Versioning

The package follows [Semantic Versioning](https://semver.org/). See [CHANGELOG.md](./CHANGELOG.md).
