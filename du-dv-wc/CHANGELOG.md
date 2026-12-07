# Changelog

All notable consumer-facing changes to `@uipath/du-document-viewer-wc`
are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package
follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0-beta.3] - 2026-12-03

Third beta. Every input, event and option from `1.0.0-beta.2` is unchanged. This release only
fixes bugs.

### Fixed

- A page that fails to draw (an expired or unauthorised image URL, an image that cannot be
  decoded, or a PDF page that fails to render) shows the page error with a Retry button instead
  of an empty page. Retry on a page that failed to load was always disabled; it now works.
- The selection-mode icon is aligned with the other floating buttons, and long burger-menu items
  wrap instead of being clipped.

## [1.0.0-beta.2] - 2026-11-27

Second beta. Every input, event and option from `1.0.0-beta.1` is unchanged, and the new
options are opt-in. `document` takes more forms, and a PDF no longer needs `dom`. The floating
controls are smaller.

### Added

- `floatingButtonsOptions.hideZoom`, `hideRotate` and `hidePageNavigation` hide the zoom
  buttons, the rotate-page button and the page navigator. `hideZoom` and `hideRotate` also turn
  off the matching keyboard shortcuts.
- `floatingButtonsOptions.showDownloadButton`: adds a "Download document" menu entry that saves
  the `document` the element was given. Off by default; hidden while `document` is unset.
- `saveDocumentFailed` event: fires when the user's "Download document" action could not save
  a copy of `document`. The element shows no message, so the host can tell the user.
- `loadError` event: fires when `document` could not be loaded for display, because its
  download failed or the viewer cannot read the file, and again on every failed Retry. `detail`
  is `{ message }`. The element still shows the error with a Retry button. An image that
  cannot be decoded is a page error, not a load error.
- A PDF `document` renders without `dom`. The element reads the pages from the PDF, with no
  words: the text view and the search are hidden, `'Tokens'` selection selects nothing, and the
  reference inputs draw their boxes as areas. Pages are measured in PDF points, so boxes taken
  from a `dom` on another scale, such as a scanned document's, need that `dom`. A PDF it cannot
  read shows a load error with a Retry button. Any other file still needs `dom`.
- `document` also takes an http(s) or `blob:` URL, `{ url, authToken }` for a URL that needs a
  bearer token, a PDF's bytes (`ArrayBuffer` or `Uint8Array`), or a `Blob`/`File`, PDF or image.
  A URL is downloaded once and read as the type its response names, so it needs no file
  extension.

### Changed

- `<ui-du-document-viewer-standalone-wc-element>` in `@uipath/du-validation-station-wc` is no
  longer deprecated. Use it for a viewer linked to that package's elements through `instance-id`,
  and this element for a viewer on its own.
- The floating controls (the buttons, the search box and the language select) are 32 px tall
  instead of 48 px, so they cover less of the document, and a click on the edge of one button no
  longer lands on its neighbour.
- The bundle is smaller: pdf.js, which the element loads at run time from its static assets, is
  no longer also bundled into it.

### Fixed

- When pdf.js cannot be loaded (a 404, a Content Security Policy block or a network error), the
  element shows its load error with a Retry button instead of loading forever, and Retry tries
  again. A host page's own `window.pdfjsLib` is handed back as soon as pdf.js has loaded, instead
  of when the last element on the page is destroyed.

## [1.0.0-beta.1] - 2026-11-11

First beta.

### Added

- `<ui-du-document-viewer-wc-element>` and its persistent variant: the document viewer of
  Validation Station and Classification Station as a standalone element. It makes no HTTP calls
  and holds no extraction or classification data. The persistent variant keeps its state across
  DOM detachment; call `forceDestroy()` when you remove it for good.
- Content inputs: the digitized document (`dom`), the original (`document`) and the text (`text`).
- Reference inputs, each a DU content reference:
  - `highlightReference`: highlighted and scrolled to.
  - `passiveReferences`: drawn as a passive highlight, such as every extracted value. The user
    can show or hide it from the viewer menu.
  - `outlineReference`: outlined, such as the value the user hovers in another element.
- `goToPage` navigates to a 1-based page or to `'next'`, `'previous'`, `'first'` or `'last'`,
  and reports the outcome in `goToPageResult`.
- `options` (`DocumentViewerOptions`), the same viewer configuration the Validation Station and
  Classification Station elements take. Its `floatingButtonsOptions` hide the text-view toggle,
  the selection-mode button, the search and each menu entry (`hideExtractedTokensToggle` for the
  passive highlight), and pick the starting selection mode. `autoRotationThreshold` tunes
  automatic page rotation, and `disableSelection` turns selection off.
- `theme` (`WcTheme`, including the Apollo Modern `'future-light'` and `'future-dark'`) and
  `language`.
- Events: `ready`, `pageCountChange`, `currentPageChange`, `textModeChange`, `goToPageResult`,
  `referenceSelect` (the user's selection, as a DU content reference) and `switchPanelSides`.
- TypeScript contracts in `types.d.ts`: `IDocumentViewerWcElement`,
  `IPersistentDocumentViewerWcElement`, `IDocumentViewerWcEventMap`, `IDocumentViewerWcJsxProps`
  and the types they reference. `@uipath/uipath-typescript` is a peer dependency, for
  `DocumentEntity` and `ResultsContentReference`.
- Entries: `main`, `polyfills`, a `styles` side-effect entry that registers the theme adopted into
  the element's shadow root, and `fonts.css` with Material Icons.
