# Changelog

All notable consumer-facing changes to `@uipath/du-classification-station-wc`
are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package
follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-09

First stable release. Code written against `1.0.0-rc.4`
keeps working, and everything added is opt-in.

### Added

- `documentViewerOptions.documentName` is the name of the document, for
  example `invoice.pdf`. "Download document" saves the file under this name.
  Without it, the file is still `document.<ext>`. The viewer removes folders
  and the characters a file system rejects, and adds the extension of the
  file's type when the name does not end with it.

### Fixed

- When pre-signed URLs are off in Orchestrator, the station reads and
  writes document data through the storage URLs Orchestrator returns.
  Those requests failed with a 500 error, because they did not name the
  folder.

## [1.0.0-rc.4] - 2026-12-03

Fourth release candidate for `1.0.0`. Code written against `1.0.0-rc.3`
keeps working, and everything added is opt-in. With
`enableTokenFeatures: false`, the page reference menu and the reference
keyboard shortcuts are now hidden too.

> 🚀 This is a **release candidate**. Please report any issues before the
> stable release.

### Added

- `options.enableDocumentReferences: false` hides the document-type references,
  turns off their keyboard shortcuts and turns drag and area selection off in
  the document, on every element. References in the input are kept in the
  saved classification and move with their pages. Default `true`; always
  `false` for an IXP document, whose result has no place for a reference.
- `resultChanged` on the standalone station and the classification form,
  the counterpart of Validation Station's `extractionResultChanged`. Opt in
  with `options.emitResultChanges`; it then fires on load and on every change,
  carrying the classification as **Save as draft** would send it, in the
  representation it was loaded in.

### Changed

- `options.enableTokenFeatures: false` now also hides the page reference menu
  and turns off the reference keyboard shortcuts, as it already hid the
  reference button.

### Fixed

- A document page that fails to draw (an expired or unauthorised image URL,
  an image that cannot be decoded, or a PDF page that fails to render) shows
  the page error with a Retry button instead of an empty page. Retry on a
  page that failed to load was always disabled; it now works.
- The document viewer's selection-mode icon is aligned with the other
  floating buttons, and long burger-menu items wrap instead of being clipped.

## [1.0.0-rc.3] - 2026-11-27

Third release candidate for `1.0.0`. Element tags and events from
`1.0.0-rc.2` are unchanged. Two changes break existing code: the standalone
station's display and behaviour properties, with their attributes, move to
the new `options` input, and TypeScript code that reads a save request's
`classification` needs the `'du'` type argument. Read **Removed** and
**Changed** before upgrading. Keyboard shortcuts now act only in the element
they are pressed in, and the document viewer's floating controls are
smaller. Everything added is opt-in.

> 🚀 This is a **release candidate**. Please report any issues before the
> stable release.

### Added

- `documentViewerOptions.floatingButtonsOptions.hideZoom`, `hideRotate` and
  `hidePageNavigation` hide the document viewer's zoom buttons, its
  rotate-page button and its page navigator. `hideZoom` and `hideRotate` also
  turn off the matching keyboard shortcuts.
- `hideExtractedTokensToggle` and `hideLanguageSelect`, which the standalone
  element already honored, are part of the published types.
- `documentViewerOptions.floatingButtonsOptions.showDownloadButton` on the
  standalone element adds a "Download document" entry to the document viewer's
  menu, which saves the original file the viewer was given. Off by default.
- The station's two halves as their own elements, for a layout of your own:
  - `<ui-du-classification-form-standalone-wc-element>` — the classified
    groups, their pages and the save actions. It takes the classification
    data and emits the standalone element's events, the three save requests
    included.
  - `<ui-du-classification-document-viewer-standalone-wc-element>` — the
    document viewer. It takes `dom` / `text` / `original` and emits `ready`,
    `currentPageChange` and `pageCountChange`; it never saves.

  Give both the same `instance-id` attribute, set before either connects, and
  connect the viewer no later than the form; they then work as one station:
  selecting a group or a page scrolls the viewer, words selected in the viewer
  can become a group's reference, and the thumbnails the viewer renders show
  in the form. Each has a
  `…-persistent-element` variant with `forceDestroy()`.
- `options` (`IClassificationStationOptions`) on every element: one object for
  the display and behaviour settings. New with it: `hideSubmitButton`,
  `hideDiscardButton` and `hideReportAsExceptionButton` (each also turns off
  the button's shortcut), `classificationSectionPosition`,
  `enableUserPreferences` / `userPreferencesKeySuffix`, and
  `defaultClassificationAreaPercentage` / `defaultClassificationAreaWidth`. The
  width the user drags the classification area to is now remembered.
- Commands, as `@uipath/du-validation-station-wc` has them, on the cloud
  element, the standalone station and the classification form element:
  - `save` (`ICsSaveCommand`) saves as **Submit** does, or as a draft with
    `{ validate: false }`, and is answered by a new `saveResult` event
    (`ICsSaveResult`: `success`, plus an `error` when the save was refused or
    failed);
  - `discardChanges` (`ICsDiscardChangesCommand`) discards with `{ value: true }`,
    behind the same confirmation dialog as **Discard**.

  Assign a new object for every command.
- A `loaded` event on every element, once per document: the classification
  has loaded (in the full station, the document viewer is ready too); on the
  document viewer element, the document has loaded, before `ready`.
- The standalone station and the classification form element accept a
  classification in the IXP representation: `docTypes` as an
  `IXPClassificationTaxonomy` (the JSON Schema of the segments, whose
  `documentTypeName` options are the document types) and
  `classificationResults` as an `IXPClassificationResult` (`output.segments`,
  each a `documentTypeName` and a `pageRange`, plus an `attribution` map keyed
  by JSON Pointer). Their save requests then carry an
  `IXPClassificationResult`, and `automaticClassificationResults` is `null`.
  For an IXP document the not-classified document type is off, so a submit
  needs every group typed. A result in the other representation, or a
  malformed taxonomy, fails the load. The element, event-map and save-request
  types take the representation parameter —
  `IClassificationStationStandaloneWcElement<'ixp'>`; see **Changed** for what
  that means for existing TypeScript code.
- `processedDocument` on the cloud element
  (`<ui-du-classification-station-wc-element>`): the data contract a Flow
  Classify node emits, as an alternative to `contentValidationData`. If both
  are set, `contentValidationData` wins. Its taxonomy and classification are
  read from the payload, and the document, DOM and text from the run that
  produced it. Such a document also fires `actionCenterTaskCompleteWithResult`
  (`{ taskId, processedDocument }`) and
  `actionCenterTaskReportAsExceptionWithReason` (`{ taskId, reason }`)
  alongside the existing task events. Complete the task with
  `processedDocument` as its `data`, verbatim.

### Changed

- **Breaking (types only):** the element, event-map, JSX-props and
  save-request types take the representation parameter and default to both
  representations, so without an argument a save request's `classification`
  is `IClassifierResultDTO | IXPClassificationResult`. Code that reads it as
  an `IClassifierResultDTO` no longer type-checks: pass `'du'`, as in
  `IClassificationStationStandaloneWcElement<'du'>` or
  `ICsSaveClassificationRequest<'du'>`, or narrow on `output`, which only the
  IXP result has. Nothing changes at run time for UiPath data.
- A page whose thumbnail is not rendered yet shows as a blank page tile
  instead of an empty image, and stays selectable by click and keyboard. The
  classification form element shows these tiles for good when no viewer is
  linked to it.
- Keyboard shortcuts act only in the element they are pressed in. Several
  stations on one page, or a linked classification form and document viewer,
  each answer the keys pressed inside them: the form's shortcuts need focus in
  the form, the viewer's in the viewer. A key pressed outside every element,
  on the page body, no longer reaches a station.
- The document viewer's floating controls (its buttons, search box and
  language select) are 32 px tall instead of 48 px, so they cover less of the
  document, and a click on the edge of one button no longer lands on its
  neighbour.
- The bundle is smaller: pdf.js, which the element loads at run time from its
  static assets, is no longer also bundled into it, and neither are the
  sign-in and animation libraries it did not use.

### Removed

- **Breaking:** the `enableTokenFeatures`, `allowNotClassifiedGroups`,
  `supportNotClassifiedGroups`, `disableShortcutsPanel`,
  `showCreateNewDocTypeOption`, `customNotClassifiedLabel` and
  `documentViewerOptions` properties of the standalone station element, and
  the ones of them the classification form and document viewer elements had,
  together with their kebab-case attributes. Set the same keys on `options`:
  `element.options = { enableTokenFeatures: false, documentViewerOptions: { … } }`.

### Fixed

- When pdf.js cannot be loaded (a 404, a Content Security Policy block or a
  network error), the document viewer shows its load error with a *Retry*
  button instead of loading forever, and *Retry* tries again. A host page's
  own `window.pdfjsLib` is handed back as soon as pdf.js has loaded, instead
  of when the last element on the page is destroyed.
- Screen readers announce the separator between the classification area and
  the document as "Resize classification and document panels", with its
  position in percent and an arrow-key hint, where they read a width in pixels
  with no name.
- Text that is not translated into the selected language yet shows in English,
  where some of it showed its translation key.
- `pdfSettings.wasmFullUrl` and `wasmRelativeUrl` reach the document viewer,
  which ignored them.

## [1.0.0-rc.2] - 2026-11-11

Second release candidate for `1.0.0`. Element tags, JS properties and events
from `1.0.0-rc.1` are unchanged. `documentViewerOptions` and
`DisableKeyboardShortcuts` are opt-in; the visible changes are accessibility
fixes, and each group's header is taller to fit its document-type label.

> 🚀 This is a **release candidate**. Public APIs (element tags, JS
> properties, events) are now considered stable and are not expected to
> change before `1.0.0`. Please report any issues before the stable release.

### Added

- `DisableKeyboardShortcuts` on `FeatureCustomization`. When `true`, the
  element turns its keyboard shortcuts off for every user, overriding the
  setting a user picks in the keyboard-shortcuts dialog: the station's
  shortcuts stop responding, their hints are hidden, and the document viewer
  menu drops its "Show available keyboard shortcuts" entry. Inside the
  document viewer, the toolbar hints, the search box's Enter navigation and
  the Alt+−, Alt++ and Alt+0 zoom keys still work. Omitted or `false`, each
  user's own setting applies.
- A `documentViewerOptions` input, typed `DocumentViewerOptions`: the same
  document-viewer configuration `@uipath/du-validation-station-wc` and
  `@uipath/du-document-viewer-wc` take. `floatingButtonsOptions` hides the
  text-view toggle (`hideTextView`), the selection-mode button
  (`hideInteractionTypeButton`), the search (`hideSearch`) and the menu's
  "Switch panel sides" (`hideSwitchPanelSidesButton`) and "Show available
  keyboard shortcuts" (`hideKeyboardShortcutsButton`) entries, and
  `defaultInteractionType` picks the selection mode the viewer starts in.
  `autoRotationThreshold` tunes automatic page rotation, and
  `disableSelection` turns word and area selection off. Unset, the viewer is
  unchanged. New exports: `DocumentViewerOptions`,
  `DocumentViewerFloatingButtonsOptions`, `InteractionType`.
- `theme` accepts the Apollo Modern themes, `'future-light'` and
  `'future-dark'`. The accepted ids are exported as `WcTheme`.

### Fixed

- Highlighting a group's reference and stepping through search matches no
  longer scroll the host page, or shift the page image inside the viewer.
- Accessibility:
  - Each group's document-type picker has a visible "Document type" label,
    where it had only a screen-reader name. The group header is taller to fit
    it.
  - The split control between two page thumbnails is named "Split after page
    N", is reachable with Tab, and shows a focus ring.
  - Each group's thumbnails form a named list. Each thumbnail is named "Page N
    of M", where it read "Select page", and marks the current page. Arrow-key
    page navigation moves the focus along with the selection.
  - The page navigator's input shows a "Go to page" tooltip on hover and focus.
  - Closing the keyboard-shortcuts dialog opened from the viewer menu returns
    focus to the menu button.

## [1.0.0-rc.1] - 2026-09-28

First release candidate for `1.0.0`. Element tags, JS properties and events
are unchanged since `1.0.0-beta.1`.

> 🚀 This is a **release candidate**. Public APIs (element tags, JS
> properties, events) are now considered stable and are not expected to
> change before `1.0.0`. Please report any issues before the stable release.

### Changed

- **`fonts.css` no longer carries the Apollo text fonts** — only Material
  Icons. The import is unchanged:

  ```ts
  import '@uipath/du-classification-station-wc/fonts.css';
  ```

  Poppins, Noto Sans (including the CJK subsets), Inconsolata and the Apollo
  icon font were tens of MB of the install, a UiPath-styled host already loads
  them, and without them the component inherits your app's own font stack —
  which is what most embedders want. Material Icons stay, because without those
  every icon renders as its ligature text.

  If you do want the UiPath typography, install
  [`@uipath/apollo-fonts`](https://www.npmjs.com/package/@uipath/apollo-fonts)
  and import its `font.css` — it also contains Material Icons, so it can replace
  the `fonts.css` import outright. Loading the WC from a UiPath-hosted
  deployment URL with `{ includeFonts: true }` is unaffected: that deployment
  is built with the full set. See the README "Fonts" section.

## [1.0.0-beta.1]

First public release. Ships the **standalone** Classification Station element:

### Added

- `<ui-du-classification-station-standalone-wc-element>` — the human-in-the-loop
  screen where a reviewer splits a multi-document file into page groups and
  assigns a document type to each, next to the original document. It makes **no
  HTTP calls**: the host supplies every input as a JS property and persists by
  listening to the save-request events, so your backend keeps control of all I/O.
  - Data inputs: `dom`, `text`, `original`, `docTypes`, `classificationResults`,
    `customizationInfo`.
  - Configuration: `documentId`, `theme`, `language`, `isReadonly`,
    `enableSaveAsDraft`, `pdfSettings`, `pageUris`, `enableTokenFeatures`,
    `allowNotClassifiedGroups`, `supportNotClassifiedGroups`,
    `disableShortcutsPanel`, `showCreateNewDocTypeOption`,
    `customNotClassifiedLabel`.
  - Events: `saveClassificationRequest`, `saveClassificationAsDraftRequest`,
    `saveExceptionReportRequest`, plus `dirty`, `hasChanges`,
    `splitClassifications` and `createNewDocType`.
- `<ui-du-classification-station-standalone-wc-persistent-element>` — the same
  element with `disconnectedCallback()` suppressed, for hosts that move it
  through portals or tab switches. Call `forceDestroy()` to tear it down.
- TypeScript contracts in `types.d.ts`:
  `IClassificationStationStandaloneWcElement`,
  `IPersistentClassificationStationStandaloneWcElement`,
  `IClassificationStationStandaloneWcEventMap`,
  `IClassificationStationStandaloneWcJsxProps`, and the DTOs they reference
  (`IClassifierResultDTO`, `IClassificationResultDTO`, `IReportAsExceptionDTO`,
  `ICustomizationInfoDTO`, `SplitClassifications`, and the three save-request
  payloads).
- A `styles` side-effect entry that registers the component's theme CSS with the
  runtime, so the theme is adopted into the element's shadow root without a
  network fetch and without applying anything to the host document.
- Opt-in `fonts.css` for hosts that do not already load Apollo fonts and
  Material Icons.
