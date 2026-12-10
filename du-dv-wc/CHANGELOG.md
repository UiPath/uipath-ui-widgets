# Changelog

All notable consumer-facing changes to `@uipath/du-document-viewer-wc`
are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package
follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-09

First stable release. Every input, event and option from `1.0.0-beta.3` is unchanged. A
password-protected PDF now shows a password form; the other additions are opt-in.

### Added

- `options.documentName` is the name of the document, for example `invoice.pdf`. "Download
  document" saves the file under this name. Without it, the file is still `document.<ext>`. The
  viewer removes folders and the characters a file system rejects, and adds the extension of the
  file's type when the name does not end with it.
- Password-protected PDFs. `document` takes a `password` in `{ url, authToken, password }`, and
  a new `{ data, password }` form for bytes or a `Blob`. With no password, or a wrong one, the
  element shows a password form in place of the document and opens it with what the user types;
  the form can show the typed password, and stays up while it is tried.
  This does not fire `loadError`. Every form `document` took before is unchanged.
- `clickableHighlights`, off by default. When set, `referenceClick` fires when the user clicks a
  word of `highlightReference` or of one of the `passiveReferences` in the page view, with that
  reference as the host assigned it. A drag is not a click. With `disableSelection` also set, the
  click keeps `highlightReference`. The text view is not covered.
- `referenceScale`, unset by default. When set, the boxes of `highlightReference`,
  `passiveReferences` and `outlineReference` are on a grid of that many units across each page
  and down it, so a host needs no page size. `referenceSelect` reports on the same grid, with the
  scale as `PageWidth` and `PageHeight`.
- CSS custom properties `--document-viewer-highlight-*` and `--document-viewer-passive-*`
  set the color, outline width and fill of the two highlights in the page view. Unset, they keep
  today's look.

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
