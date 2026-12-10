/**
 * Public TypeScript types for `@uipath/du-classification-station-wc`.
 *
 * Covers the **standalone** web components exposed by this package:
 *
 *   Classification Station (page thumbnails + document viewer + split/classify form):
 *     <ui-du-classification-station-standalone-wc-element>
 *     <ui-du-classification-station-standalone-wc-persistent-element>
 *
 *   Its two halves, as separate elements that link through an `instance-id` attribute:
 *     <ui-du-classification-form-standalone-wc-element>
 *     <ui-du-classification-form-standalone-wc-persistent-element>
 *     <ui-du-classification-document-viewer-standalone-wc-element>
 *     <ui-du-classification-document-viewer-standalone-wc-persistent-element>
 *
 * The standalone variants make **no HTTP calls**. The consumer provides all
 * document data as JS properties, and persistence is handled by the host
 * listening to `saveClassificationRequest` / `saveClassificationAsDraftRequest` /
 * `saveExceptionReportRequest`.
 *
 * The package also registers `<ui-du-classification-station-wc-element>` (and a
 * persistent variant). That is the **cloud** element: it fetches the document
 * from Orchestrator storage buckets using an `authToken` + `platform` pair, and
 * is intended for UiPath-internal Action Center hosts. It is deliberately not
 * typed here — use the standalone element unless you are that host.
 */

import { DocumentEntity, DocumentTypeEntity, ResultsContentReference } from '@uipath/uipath-typescript/document-understanding';

/** Theme id accepted by the `theme` input. `future-light` and `future-dark` are the Apollo Modern themes. */
export type WcTheme = 'light' | 'dark' | 'light-hc' | 'dark-hc' | 'future-light' | 'future-dark';

// ─── Document viewer ──────────────────────────────────────────────────────────

/** Document-viewer interaction mode. */
export type InteractionType = 'Tokens' | 'Area' | 'UserChoice' | 'Text';

/** Visibility/behavior toggles for the document viewer's floating controls. */
export interface DocumentViewerFloatingButtonsOptions {
    /** Hide the text-view toggle button. */
    hideTextView?: boolean;
    /** Hide the interaction-type (selection mode) button. */
    hideInteractionTypeButton?: boolean;
    /** Interaction mode the viewer starts in. @default 'Tokens' */
    defaultInteractionType?: InteractionType;
    /** Hide the button that flips the viewer to the other side of the panel. */
    hideSwitchPanelSidesButton?: boolean;
    /** Hide the keyboard-shortcuts button. */
    hideKeyboardShortcutsButton?: boolean;
    /** Hide the in-document search button. */
    hideSearch?: boolean;
    /**
     * Hide the show/hide extracted-tokens entry in the viewer's burger menu, and
     * disable the keyboard shortcut that toggles it.
     */
    hideExtractedTokensToggle?: boolean;
    /** Hide the language dropdown entirely. */
    hideLanguageSelect?: boolean;
    /** Hide the zoom-in, zoom-out and reset-zoom buttons, and turn off their keyboard shortcuts. */
    hideZoom?: boolean;
    /** Hide the rotate-page button, and turn off its keyboard shortcut. */
    hideRotate?: boolean;
    /** Hide the page navigator. */
    hidePageNavigation?: boolean;
    /**
     * Show a "Download document" entry in the viewer's burger menu, which saves the original file
     * the viewer was given. @default false
     */
    showDownloadButton?: boolean;
}

/** Fine-grained configuration for the document viewer. */
export interface DocumentViewerOptions {
    floatingButtonsOptions?: DocumentViewerFloatingButtonsOptions;
    /**
     * Auto-rotate a page when a rotation type is detected across a proportion of
     * the page's sections greater than this threshold.
     *
     * Accepted values: (0,1]. @default 0.7
     */
    autoRotationThreshold?: number;
    /**
     * Disable text/area selection in the viewer for apps that don't need it.
     * Also hides the interaction-type button, which only switches selection modes.
     */
    disableSelection?: boolean;
    /**
     * The name of the document, such as `invoice.pdf`. "Download document" saves the file under
     * this name: folders and the characters a file system rejects are removed, and the extension of
     * the file's type is added when the name does not end with it. @default 'document', with that
     * extension
     */
    documentName?: string;
}

/**
 * Display and behaviour options shared by every Classification Station element. Each key is
 * optional: unset, the element keeps its default.
 *
 * @example
 * ```ts
 * element.options = {
 *     hideReportAsExceptionButton: true,
 *     classificationSectionPosition: 'right',
 *     documentViewerOptions: { floatingButtonsOptions: { hideSearch: true } },
 * };
 * ```
 */
export interface IClassificationStationOptions {
    /** Hides the Submit button and turns off its keyboard shortcut. */
    hideSubmitButton?: boolean;
    /** Hides the Discard button and turns off its keyboard shortcut. */
    hideDiscardButton?: boolean;
    /** Hides the Report as exception button and turns off its keyboard shortcut. */
    hideReportAsExceptionButton?: boolean;
    /** Which side of the document viewer the classification area starts on. Full station only. @default 'left' */
    classificationSectionPosition?: 'left' | 'right';
    /**
     * When `false`, nothing the user changes (panel side, panel width, keyboard shortcuts on/off) is
     * read from or saved to the browser's storage. Full station only. @default true
     */
    enableUserPreferences?: boolean;
    /** Appended to every user-preference storage key, so separate hosts keep separate preferences. Full station only. */
    userPreferencesKeySuffix?: string;
    /**
     * Width the classification area starts at, as a percentage (0-100) of the component. Takes
     * precedence over `defaultClassificationAreaWidth`. A width the user has already dragged wins
     * over both, and the area is always kept within 30-80% of the component. Full station only.
     */
    defaultClassificationAreaPercentage?: number;
    /** Width the classification area starts at, in pixels. Ignored when `defaultClassificationAreaPercentage` is set. Full station only. */
    defaultClassificationAreaWidth?: number;
    /**
     * Configuration for the embedded document viewer — the same shape Validation Station takes. The
     * document viewer element always turns `floatingButtonsOptions.hideSwitchPanelSidesButton` on:
     * there is no panel beside it to switch with.
     */
    documentViewerOptions?: DocumentViewerOptions;
    /** When `false`, turns off the features that need words selected in the document. @default true */
    enableTokenFeatures?: boolean;
    /**
     * When `false`, hides the document-type references: the reference button, the add, change and
     * remove actions and the page reference menu. It also turns off their keyboard shortcuts, and
     * drag and area selection in the document with the "Selection mode" button.
     * References in the input are kept in the saved classification and move with their pages. They
     * are also hidden while `enableTokenFeatures` is `false`, and always for an IXP document. @default true
     */
    enableDocumentReferences?: boolean;
    /** Hides the keyboard-shortcuts entry in the document viewer. @default false */
    disableShortcutsPanel?: boolean;
    /** When `false`, the user cannot pick the not-classified document type for a group. Ignored, as `false`, for an IXP document. @default true */
    allowNotClassifiedGroups?: boolean;
    /** Renders a dedicated "not classified" group for unassigned pages. Ignored, as `false`, for an IXP document. @default false */
    supportNotClassifiedGroups?: boolean;
    /** Offers a "Create new document type" entry in the type picker; the host owns the creation flow. @default false */
    showCreateNewDocTypeOption?: boolean;
    /** Overrides the label shown on the "not classified" group. */
    customNotClassifiedLabel?: string;
    /** Emits `resultChanged` on load and on every change to the classification. Standalone station and form only; the cloud element ignores it. @default false */
    emitResultChanges?: boolean;
}

// ─── Classification results ───────────────────────────────────────────────────

/** Where a classified document starts and ends within the parent file. */
export interface IClassificationDocumentBoundsDTO {
    StartPage: number;
    PageCount: number;
    TextStartIndex: number;
    TextLength: number;
    /** Compressed page range (`'1-3,5'`). */
    PageRange?: string;
}

/** One classified document: a page range paired with the document type assigned to it. */
export interface IClassificationResultDTO {
    DocumentId: string;
    DocumentTypeId: string;
    Confidence: number;
    OcrConfidence: number;
    ClassifierName: string;
    DocumentBounds: IClassificationDocumentBoundsDTO;
    /** The OCR reference that justifies the classification, if one was assigned. */
    Reference: ResultsContentReference | null;
}

/**
 * The classification of a whole file — the payload of the `classificationResults`
 * input and of every save-request event.
 */
export interface IClassifierResultDTO {
    Classifications: IClassificationResultDTO[];
}

// ─── Exception reporting ──────────────────────────────────────────────────────

/** Payload of `saveExceptionReportRequest` — a document the validator could not classify. */
export interface IReportAsExceptionDTO {
    DocumentId: string;
    Reason: string | undefined;
}

// ─── Customization ────────────────────────────────────────────────────────────

/** Feature toggles from the station's customization info. */
export interface IFeatureCustomization {
    /** Allows the validator to drag pages between classified groups. */
    EnablePageReordering?: boolean;
    /**
     * Turns the keyboard shortcuts off for every user, overriding the setting a
     * user picks in the keyboard-shortcuts dialog: the station's shortcuts stop
     * responding, their hints are hidden, and the document viewer menu drops its
     * "Show available keyboard shortcuts" entry. Inside the document viewer, the toolbar hints,
     * the search box's Enter navigation and the Alt+−, Alt++ and Alt+0 zoom keys
     * still work.
     */
    DisableKeyboardShortcuts?: boolean;
}

/**
 * Payload of the `customizationInfo` input. `FeatureCustomization: null` — the
 * element's default when the host assigns nothing — means "every customization off".
 */
export interface ICustomizationInfoDTO {
    FeatureCustomization: IFeatureCustomization | null;
}

// ─── Split output ─────────────────────────────────────────────────────────────

/** One document type paired with the compressed page range it covers (`'1-3,5'`). */
export interface SplitClassification {
    documentTypeId: string;
    pageRange: string;
}

/** Payload of the `splitClassifications` event. */
export interface SplitClassifications {
    split: SplitClassification[];
}

// ─── IXP representation ───────────────────────────────────────────────────────

/** The provenance of one segment's document type. A classification cites no place in the document. */
export interface IXPClassificationAttribution {
    /** Confidence in the document type, between 0 and 1. */
    confidence: number;
    sources: [];
}

/** One document found in the file: its type and the pages it spans. */
export interface IXPClassificationSegment {
    /** The document type, one of the names the {@link IXPClassificationTaxonomy} lists. */
    documentTypeName: string;
    /** Compressed 1-based page range (`'1-3,5'`); empty or absent for the whole file. */
    pageRange?: string;
}

/**
 * A classification in the IXP representation — what an IXP document's `classificationResults`
 * is supplied as, and what its saves emit. A submit attributes every segment with confidence 1; a
 * draft gives each segment the confidence it has in the station (the loaded one, or 1 once edited).
 *
 * Discriminated by `output`: an `IClassifierResultDTO` is PascalCase throughout and never has it.
 */
export interface IXPClassificationResult {
    /** The documents of the file, in page order. */
    output: { segments: IXPClassificationSegment[] };
    /**
     * Keyed by RFC 6901 JSON Pointer into `output`, e.g. `'/segments/0/documentTypeName'`. A
     * segment without an entry loads with confidence 0.
     */
    attribution: Partial<Record<string, IXPClassificationAttribution>>;
}

/** One document type option of an {@link IXPClassificationTaxonomy}. */
export interface IXPClassificationDocumentTypeOption {
    type: 'string';
    /** The document type name. */
    enum: [string];
    description?: string;
}

/**
 * The document types in the IXP representation: the JSON Schema of
 * {@link IXPClassificationResult.output}, whose `documentTypeName` options are the document types
 * a segment may take. Each type's name is also its id.
 *
 * Discriminated by being an object: the UiPath document types are an array.
 */
export interface IXPClassificationTaxonomy {
    type: 'object';
    properties: {
        segments: {
            type: 'array';
            description?: string;
            items: {
                type: 'object';
                properties: {
                    documentTypeName: { anyOf: IXPClassificationDocumentTypeOption[] };
                    pageRange: { type: 'string' };
                };
                required: string[];
                additionalProperties: false;
            };
        };
    };
    required: string[];
    additionalProperties: false;
}

/**
 * The representation a standalone element's document is supplied in, and so saved back in:
 * `'du'` for the UiPath SDK contracts, `'ixp'` for {@link IXPClassificationTaxonomy} +
 * {@link IXPClassificationResult}. The form of `docTypes` decides it.
 *
 * The element, event-map and save-payload types take it as a type parameter, defaulting to
 * both. Declare it on the element's type to narrow every input and emitted payload together:
 *
 * @example
 * const ref = useRef<IClassificationStationStandaloneWcElement<'ixp'>>(null);
 * ref.current?.addEventListener('saveClassificationRequest', (e) => save(e.detail.classification.output));
 */
export type CsRepresentation = 'du' | 'ixp';

/** The document types of representation `R`. */
export type DocTypesOf<R extends CsRepresentation> = R extends 'ixp' ? IXPClassificationTaxonomy : DocumentTypeEntity[];

/** The classification a host supplies, and a save emits, in representation `R`. */
export type ClassificationResultOf<R extends CsRepresentation> = R extends 'ixp' ? IXPClassificationResult : IClassifierResultDTO;

// ─── Save requests ────────────────────────────────────────────────────────────

/**
 * Payload of `saveClassificationRequest` — the user pressed **Save**.
 *
 * `classification` is the classification **after** the user's edits, in the representation the
 * document was supplied in; `automaticClassificationResults` is what the host originally supplied
 * through the `classificationResults` input, for hosts that want to diff the two.
 */
export interface ICsSaveClassificationRequest<R extends CsRepresentation = CsRepresentation> {
    documentId: string;
    classification: ClassificationResultOf<R>;
    /** Always `null` for an IXP document. */
    automaticClassificationResults: (R extends 'ixp' ? never : IClassifierResultDTO) | null;
}

/** Payload of `saveClassificationAsDraftRequest` — the user pressed **Save as draft**. */
export interface ICsSaveClassificationAsDraftRequest<R extends CsRepresentation = CsRepresentation> {
    documentId: string;
    /** The classification after the user's edits, in the representation the document was supplied in. */
    classification: ClassificationResultOf<R>;
}

/** Payload of `saveExceptionReportRequest` — the user pressed **Report as exception**. */
export interface ICsSaveExceptionReportRequest {
    documentId: string;
    exceptionReport: IReportAsExceptionDTO;
}

// ─── Commands ─────────────────────────────────────────────────────────────────

/** The `save` command. */
export interface ICsSaveCommand {
    /** `false` saves a draft; omitted or `true` validates the form and submits. */
    validate?: boolean;
}

/** The `discardChanges` command. */
export interface ICsDiscardChangesCommand {
    /** `true` discards; `false` does nothing. */
    value: boolean;
}

/** Detail of `saveResult` — the answer to a `save` command. */
export interface ICsSaveResult {
    success: boolean;
    /** Why the save was refused (plain English), or the backend's error key or message. */
    error?: string;
}

// ─── Event map ────────────────────────────────────────────────────────────────

/**
 * Maps every custom-event name emitted by the standalone Classification Station
 * web component to the type carried in `CustomEvent.detail`.
 *
 * Note that `dirty` and `hasChanges` are **not** the same signal and neither is
 * derived from the other. `dirty` is a flag set by any mutation routed through the
 * station's dirtying path; `hasChanges` is a structural comparison of the current
 * classification against the one loaded (or last saved), and considers only group
 * count, each group's document type, each group's page count, and each page's
 * index / index-in-group. Assigning an OCR reference to a group sets `dirty` but
 * not `hasChanges`; a change that cancels out structurally can clear `hasChanges`
 * while `dirty` stays set.
 */
export interface IClassificationStationStandaloneWcEventMap<R extends CsRepresentation = CsRepresentation> {
    /**
     * The document's classification has loaded — in the full station, once the document viewer is
     * ready too. Fires once per document; detail is always `true`.
     */
    loaded: boolean;
    /** Unsaved changes (true) / clean (false). A flag, not a comparison — see above. */
    dirty: boolean;
    /** The classification differs structurally from the loaded one — see above. */
    hasChanges: boolean;
    /** The current split, as document type + compressed page range pairs. */
    splitClassifications: SplitClassifications;
    /**
     * The user asked to create a new document type. Only reachable when
     * `options.showCreateNewDocTypeOption` is set; the host owns the creation flow.
     */
    createNewDocType: void;
    /** The user pressed **Save** — the host must persist this. */
    saveClassificationRequest: ICsSaveClassificationRequest<R>;
    /** The user pressed **Save as draft** — the host must persist this. */
    saveClassificationAsDraftRequest: ICsSaveClassificationAsDraftRequest<R>;
    /** The user pressed **Report as exception** — the host routes the document onward. */
    saveExceptionReportRequest: ICsSaveExceptionReportRequest;
    /** Answers every `save` command: refused, failed or saved. */
    saveResult: ICsSaveResult;
    /**
     * The classification as **Save as draft** would send it, in the representation the document was
     * loaded in. Fires on load and on every change, only while `options.emitResultChanges` is on.
     */
    resultChanged: ClassificationResultOf<R>;
}

// ─── Element interfaces ───────────────────────────────────────────────────────

/**
 * Strongly-typed interface for `<ui-du-classification-station-standalone-wc-element>`.
 *
 * The standalone variant makes no HTTP calls. The consumer provides document data
 * as JS properties and persists by listening to the three save-request events.
 *
 * Object-valued inputs (`dom`, `docTypes`, `classificationResults`,
 * `customizationInfo`, `pdfSettings`, `pageUris`) **must be set as JS properties,
 * not HTML attributes** — Angular Elements cannot deserialise object JSON from
 * attributes. They are compared by reference, so mutating an object you already
 * assigned does nothing; assign a new one.
 */
export interface IClassificationStationStandaloneWcElement<R extends CsRepresentation = CsRepresentation> extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /**
     * Document identifier. The element renders an idle screen until this is set, so assign it
     * **last** — after the data inputs — and the station mounts exactly once with all of its data
     * already buffered, rather than mounting empty and having the inputs arrive underneath.
     */
    documentId: string | undefined;

    // ── Data inputs (replace the HTTP fetches of the cloud variant) ───────────

    /** Document object model (digitized document). */
    dom: DocumentEntity | undefined;
    /** Plain text content of the document. */
    text: string | undefined;
    /** Original document as a base64 data URL — drives the PDF/canvas viewer. */
    original: string | undefined;
    /**
     * The document types the validator may classify into — normally `taxonomy.DocumentTypes`, or
     * an {@link IXPClassificationTaxonomy}, which makes every save emit the IXP representation.
     */
    docTypes: DocTypesOf<R> | undefined;
    /**
     * The classification to load. Pass the validated (draft) results if the document
     * has been partially reviewed, otherwise the automatic classifier output. `null`
     * is meaningful — an unclassified document — and is distinct from leaving the
     * input unset, which keeps the element waiting.
     */
    classificationResults: ClassificationResultOf<R> | null | undefined;
    /**
     * Station customization. Defaults to `{ FeatureCustomization: null }` — every
     * customization off.
     */
    customizationInfo: ICustomizationInfoDTO;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. Unsupported values are ignored. @default 'en' */
    language: string;
    /** When true, the component renders in read-only mode. @default false */
    isReadonly: boolean;
    /** When true, a "Save as draft" action is available. @default false */
    enableSaveAsDraft: boolean;
    /** PDF viewer settings. Type: the `IPDFSettings` / `DocumentSettings` shape. */
    pdfSettings: unknown;
    /** Pre-rendered page images, one per page, used instead of rendering the PDF. */
    pageUris: string[] | undefined;
    /** Display and behaviour options. Assign a new object to change them. */
    options: IClassificationStationOptions | undefined;

    // ── Command inputs ────────────────────────────────────────────────────────

    /**
     * Saves, as the **Submit** button does, or as a draft with `{ validate: false }`. Assign a new
     * object for every save; the answer arrives as the `saveResult` event.
     */
    save: ICsSaveCommand | undefined;
    /**
     * `{ value: true }` discards every unsaved change, behind the same confirmation dialog as the
     * **Discard** button. Assign a new object each time.
     */
    discardChanges: ICsDiscardChangesCommand | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IClassificationStationStandaloneWcEventMap<R>>(
        type: K,
        listener: (event: CustomEvent<IClassificationStationStandaloneWcEventMap<R>[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IClassificationStationStandaloneWcEventMap<R>>(
        type: K,
        listener: (event: CustomEvent<IClassificationStationStandaloneWcEventMap<R>[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Extends `IClassificationStationStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive portal
 * detachments (e.g. tab switches). Call `forceDestroy()` when the element is being
 * permanently removed (`ngOnDestroy` / `useEffect` cleanup / `componentWillUnmount`),
 * or the inner Angular component leaks.
 */
export interface IPersistentClassificationStationStandaloneWcElement<R extends CsRepresentation = CsRepresentation>
    extends IClassificationStationStandaloneWcElement<R> {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

// ─── React JSX props ──────────────────────────────────────────────────────────

/**
 * Props for `<ui-du-classification-station-standalone-wc-element>` in React JSX.
 *
 * React 18 — complex object inputs (`dom`, `docTypes`, `classificationResults`,
 * `customizationInfo`, `pdfSettings`, `pageUris`) must be set via a `ref` as JS
 * properties; React 18 serialises JSX props to HTML attributes and Angular
 * Elements cannot deserialise object JSON.
 *
 * React 19 — supports passing complex object props directly as JSX attributes.
 */
export interface IClassificationStationStandaloneWcJsxProps<R extends CsRepresentation = CsRepresentation> {
    // ── Setup + data inputs ───────────────────────────────────────────────────
    documentId?: string;
    dom?: DocumentEntity;
    text?: string;
    original?: string;
    docTypes?: DocTypesOf<R>;
    classificationResults?: ClassificationResultOf<R> | null;
    customizationInfo?: ICustomizationInfoDTO;

    // ── Scalar configuration inputs ───────────────────────────────────────────
    theme?: WcTheme;
    language?: string;
    /** JS property form. */
    isReadonly?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-readonly'?: boolean;
    /** JS property form. */
    enableSaveAsDraft?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'enable-save-as-draft'?: boolean;
    options?: IClassificationStationOptions;

    // ── Complex configuration inputs ──────────────────────────────────────────
    /** PDF viewer settings. Type: the `IPDFSettings` / `DocumentSettings` shape. */
    pdfSettings?: unknown;
    pageUris?: string[];

    // ── Commands — assign a new object for each ───────────────────────────────
    save?: ICsSaveCommand;
    discardChanges?: ICsDiscardChangesCommand;

    // ── Common HTML attributes ────────────────────────────────────────────────
    id?: string;
    className?: string;
    class?: string;
    style?: string | Record<string, string | number>;
    title?: string;
    role?: string;
    tabIndex?: number;
    part?: string;
    slot?: string;
    draggable?: boolean;
    hidden?: boolean;
    // Allow arbitrary data-* / aria-* attributes while preserving strong typing
    [dataAttr: `data-${string}`]: string | number | boolean | null | undefined;
    [ariaAttr: `aria-${string}`]: string | number | boolean | null | undefined;
}

/** Props for `<ui-du-classification-station-standalone-wc-persistent-element>` in React JSX. */
export type IPersistentClassificationStationStandaloneWcJsxProps<R extends CsRepresentation = CsRepresentation> =
    IClassificationStationStandaloneWcJsxProps<R>;

// ─── Sub-component elements: classification form + document viewer ─────────────

/**
 * Maps every custom-event name emitted by `<ui-du-classification-form-standalone-wc-element>`
 * to the type carried in `CustomEvent.detail`. Same events, same meaning as the standalone
 * station — see {@link IClassificationStationStandaloneWcEventMap}.
 */
export type IClassificationFormStandaloneWcEventMap<R extends CsRepresentation = CsRepresentation> =
    IClassificationStationStandaloneWcEventMap<R>;

/**
 * Maps every custom-event name emitted by
 * `<ui-du-classification-document-viewer-standalone-wc-element>` to the type carried in
 * `CustomEvent.detail`.
 */
export interface IClassificationDocumentViewerStandaloneWcEventMap {
    /** The document and its customization have loaded. Fires once per document; `ready` follows once it is shown. */
    loaded: boolean;
    /** The viewer is ready to display the document. */
    ready: boolean;
    /** The page in view changed, by scrolling or by the linked form (1-based). */
    currentPageChange: number;
    /** The document's page count is known (once ready). */
    pageCountChange: number;
}

/**
 * Strongly-typed interface for `<ui-du-classification-form-standalone-wc-element>` — the
 * classification panel of the standalone station (classified groups, their pages and the save
 * actions) without the document viewer.
 *
 * Like the standalone station it makes no HTTP calls: assign the data as JS properties and
 * persist by listening to the three save-request events.
 *
 * **Linking.** Give it and a `<ui-du-classification-document-viewer-standalone-wc-element>` the
 * same `instance-id` attribute, set before either element connects, and connect the viewer no
 * later than this element: it loads as soon as it connects and sends its page order once, so a
 * viewer connected afterwards never finishes loading. Linked, the two work as one
 * station: selecting a group or a page scrolls the viewer, the reference button highlights in
 * the viewer, words selected in the viewer can become a group's reference, and the page
 * thumbnails the viewer renders show here. On its own the element shows no thumbnails —
 * each page appears as a blank page tile, still selectable by click and keyboard.
 */
export interface IClassificationFormStandaloneWcElement<R extends CsRepresentation = CsRepresentation> extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Assign it **last**, after the data inputs — see the standalone station. */
    documentId: string | undefined;
    /**
     * Links this element to a document viewer element that carries the same value. Read once,
     * when the element is created: set it as the `instance-id` **attribute** before the element
     * connects. Changing it later has no effect.
     */
    instanceId: string | undefined;

    // ── Data inputs ───────────────────────────────────────────────────────────

    /** Document object model (digitized document). */
    dom: DocumentEntity | undefined;
    /**
     * The document types the validator may classify into — normally `taxonomy.DocumentTypes`, or
     * an {@link IXPClassificationTaxonomy}, which makes every save emit the IXP representation.
     */
    docTypes: DocTypesOf<R> | undefined;
    /**
     * The classification to load. `null` is meaningful — an unclassified document — and is
     * distinct from leaving the input unset, which keeps the element waiting.
     */
    classificationResults: ClassificationResultOf<R> | null | undefined;
    /**
     * Station customization, which a linked document viewer takes from this element. Defaults to
     * `{ FeatureCustomization: null }` — every customization off.
     */
    customizationInfo: ICustomizationInfoDTO;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. Unsupported values are ignored. @default 'en' */
    language: string;
    /** When true, the classification can be viewed but not edited or saved. @default false */
    isReadonly: boolean;
    /** When true, a "Save as draft" action is available. @default false */
    enableSaveAsDraft: boolean;
    /** Display and behaviour options. Assign a new object to change them. */
    options: IClassificationStationOptions | undefined;

    // ── Command inputs ────────────────────────────────────────────────────────

    /**
     * Saves, as the **Submit** button does, or as a draft with `{ validate: false }`. Assign a new
     * object for every save; the answer arrives as the `saveResult` event.
     */
    save: ICsSaveCommand | undefined;
    /**
     * `{ value: true }` discards every unsaved change, behind the same confirmation dialog as the
     * **Discard** button. Assign a new object each time.
     */
    discardChanges: ICsDiscardChangesCommand | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IClassificationFormStandaloneWcEventMap<R>>(
        type: K,
        listener: (event: CustomEvent<IClassificationFormStandaloneWcEventMap<R>[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IClassificationFormStandaloneWcEventMap<R>>(
        type: K,
        listener: (event: CustomEvent<IClassificationFormStandaloneWcEventMap<R>[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Strongly-typed interface for `<ui-du-classification-document-viewer-standalone-wc-element>` —
 * the document viewer of the standalone station, without the classification panel. It makes no
 * HTTP calls: assign the document as JS properties.
 *
 * **Linking.** With the same `instance-id` as a
 * `<ui-du-classification-form-standalone-wc-element>` the two work as one station (see
 * {@link IClassificationFormStandaloneWcElement}). Each applies its own `customizationInfo`, so give
 * both the same one. A linked viewer takes the page order from the form — while the customization's
 * `EnablePageReordering` is on it waits for the form's page order before showing pages — so a
 * linked viewer waits for its form: connect it before the form, or both in one synchronous block,
 * since one connected after the form has loaded never finishes loading. Without an `instance-id` it
 * shows the pages in document order.
 *
 * To remount a linked pair, give the new elements a fresh `instance-id`: a removed element is torn
 * down only shortly after it disconnects, and until then it still answers the old id.
 */
export interface IClassificationDocumentViewerStandaloneWcElement extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Assign it **last**, after the data inputs. */
    documentId: string | undefined;
    /**
     * Links this element to a classification form element that carries the same value. Read
     * once, when the element is created: set it as the `instance-id` **attribute** before the
     * element connects. Changing it later has no effect.
     */
    instanceId: string | undefined;

    // ── Data inputs ───────────────────────────────────────────────────────────

    /** Document object model (digitized document). Required in every mode. */
    dom: DocumentEntity | undefined;
    /** Plain text content of the document. */
    text: string | undefined;
    /** Original document as a base64 data URL — drives the PDF/canvas viewer. */
    original: string | undefined;
    /**
     * Station customization, applied by this element whether linked or not — give a linked form
     * the same one. Unset, a linked viewer takes the form's, and an unlinked one turns every
     * customization off.
     */
    customizationInfo: ICustomizationInfoDTO | undefined;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. Unsupported values are ignored. @default 'en' */
    language: string;
    /** PDF viewer settings. Type: the `IPDFSettings` / `DocumentSettings` shape. */
    pdfSettings: unknown;
    /** Pre-rendered page images, one per page, used instead of rendering the PDF. */
    pageUris: string[] | undefined;
    /** Display and behaviour options. Assign a new object to change them. */
    options: IClassificationStationOptions | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IClassificationDocumentViewerStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IClassificationDocumentViewerStandaloneWcEventMap[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IClassificationDocumentViewerStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IClassificationDocumentViewerStandaloneWcEventMap[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/** `IClassificationFormStandaloneWcElement` plus the teardown the persistent variant needs. */
export interface IPersistentClassificationFormStandaloneWcElement<R extends CsRepresentation = CsRepresentation>
    extends IClassificationFormStandaloneWcElement<R> {
    /** Tears down the inner Angular component. Must be called when the element is permanently removed. */
    forceDestroy(): void;
}

/** `IClassificationDocumentViewerStandaloneWcElement` plus the teardown the persistent variant needs. */
export interface IPersistentClassificationDocumentViewerStandaloneWcElement extends IClassificationDocumentViewerStandaloneWcElement {
    /** Tears down the inner Angular component. Must be called when the element is permanently removed. */
    forceDestroy(): void;
}

/** Attributes every element accepts in React JSX. */
export interface ICsWcCommonJsxProps {
    id?: string;
    className?: string;
    class?: string;
    style?: string | Record<string, string | number>;
    title?: string;
    role?: string;
    tabIndex?: number;
    part?: string;
    slot?: string;
    draggable?: boolean;
    hidden?: boolean;
    [dataAttr: `data-${string}`]: string | number | boolean | null | undefined;
    [ariaAttr: `aria-${string}`]: string | number | boolean | null | undefined;
}

/**
 * Props for `<ui-du-classification-form-standalone-wc-element>` in React JSX. With React 18,
 * set the object inputs through a `ref` as JS properties; React 19 passes them directly.
 */
export interface IClassificationFormStandaloneWcJsxProps<R extends CsRepresentation = CsRepresentation> extends ICsWcCommonJsxProps {
    documentId?: string;
    /** Set before the element connects; read once. */
    'instance-id'?: string;
    dom?: DocumentEntity;
    docTypes?: DocTypesOf<R>;
    classificationResults?: ClassificationResultOf<R> | null;
    customizationInfo?: ICustomizationInfoDTO;
    theme?: WcTheme;
    language?: string;
    isReadonly?: boolean;
    'is-readonly'?: boolean;
    enableSaveAsDraft?: boolean;
    'enable-save-as-draft'?: boolean;
    options?: IClassificationStationOptions;
    /** Commands — assign a new object for each. */
    save?: ICsSaveCommand;
    discardChanges?: ICsDiscardChangesCommand;
}

/**
 * Props for `<ui-du-classification-document-viewer-standalone-wc-element>` in React JSX. With
 * React 18, set the object inputs through a `ref` as JS properties; React 19 passes them directly.
 */
export interface IClassificationDocumentViewerStandaloneWcJsxProps extends ICsWcCommonJsxProps {
    documentId?: string;
    /** Set before the element connects; read once. */
    'instance-id'?: string;
    dom?: DocumentEntity;
    text?: string;
    original?: string;
    customizationInfo?: ICustomizationInfoDTO;
    theme?: WcTheme;
    language?: string;
    /** PDF viewer settings. Type: the `IPDFSettings` / `DocumentSettings` shape. */
    pdfSettings?: unknown;
    pageUris?: string[];
    options?: IClassificationStationOptions;
}

// ─── Global type augmentations ────────────────────────────────────────────────

declare global {
    interface HTMLElementTagNameMap {
        'ui-du-classification-station-standalone-wc-element': IClassificationStationStandaloneWcElement;
        'ui-du-classification-station-standalone-wc-persistent-element': IPersistentClassificationStationStandaloneWcElement;
        'ui-du-classification-form-standalone-wc-element': IClassificationFormStandaloneWcElement;
        'ui-du-classification-form-standalone-wc-persistent-element': IPersistentClassificationFormStandaloneWcElement;
        'ui-du-classification-document-viewer-standalone-wc-element': IClassificationDocumentViewerStandaloneWcElement;
        'ui-du-classification-document-viewer-standalone-wc-persistent-element': IPersistentClassificationDocumentViewerStandaloneWcElement;
    }

    namespace React {
        namespace JSX {
            interface IntrinsicElements {
                'ui-du-classification-station-standalone-wc-element': IClassificationStationStandaloneWcJsxProps;
                'ui-du-classification-station-standalone-wc-persistent-element': IPersistentClassificationStationStandaloneWcJsxProps;
                'ui-du-classification-form-standalone-wc-element': IClassificationFormStandaloneWcJsxProps;
                'ui-du-classification-form-standalone-wc-persistent-element': IClassificationFormStandaloneWcJsxProps;
                'ui-du-classification-document-viewer-standalone-wc-element': IClassificationDocumentViewerStandaloneWcJsxProps;
                'ui-du-classification-document-viewer-standalone-wc-persistent-element': IClassificationDocumentViewerStandaloneWcJsxProps;
            }
        }
    }
}
