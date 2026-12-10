/**
 * Public TypeScript types for `@uipath/du-document-viewer-wc`.
 *
 * Covers the document viewer web component:
 *
 *   <ui-du-document-viewer-wc-element>
 *   <ui-du-document-viewer-wc-persistent-element>
 *
 * The element is the document viewer Validation Station and Classification Station share, with no
 * station behind it. It calls no service of its own, fetching only a `document` URL the host gives
 * it, and keeps no extraction or classification state: the host assigns the document as JS
 * properties, and links the viewer to its other elements through DU content references —
 * `highlightReference`, `passiveReferences` and `outlineReference` in, `referenceSelect` and
 * `referenceClick` out. The host styles the page view's highlights through the
 * `--document-viewer-*` CSS custom properties the README lists.
 */

import type {
    DocumentEntity,
    ResultsContentReference,
} from '@uipath/uipath-typescript/document-understanding';

/** Theme id accepted by the `theme` input. `future-light` and `future-dark` are the Apollo Modern themes. */
export type WcTheme = 'light' | 'dark' | 'light-hc' | 'dark-hc' | 'future-light' | 'future-dark';

// ─── Document ─────────────────────────────────────────────────────────────────

/** A `document` URL that needs a bearer token to download. */
export interface DocumentViewerUrl {
    /** A `blob:` or http(s) URL; a data URL needs no token. */
    url: string;
    /**
     * Bearer token sent as `Authorization: Bearer <authToken>` when the viewer downloads `url`,
     * for display and for "Download document".
     */
    authToken?: string;
    /** The password that opens the document when it is a password-protected PDF. */
    password?: string;
}

/** A PDF's bytes or a `Blob`, with the password that opens it when it is password-protected. */
export interface DocumentViewerFile {
    data: ArrayBuffer | Uint8Array | Blob;
    /** The password that opens the document when it is a password-protected PDF. */
    password?: string;
}

/**
 * What `document` accepts: a URL, a URL with its token or password, a PDF's bytes, a `Blob` (a PDF
 * or an image), or bytes or a `Blob` with a password.
 */
export type DocumentViewerSource = string | DocumentViewerUrl | ArrayBuffer | Uint8Array | Blob | DocumentViewerFile;

// ─── Options ──────────────────────────────────────────────────────────────────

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
    /**
     * Hide the button that asks the host to move the viewer to the other side of its layout
     * (`switchPanelSides`).
     */
    hideSwitchPanelSidesButton?: boolean;
    /** Hide the keyboard-shortcuts button. */
    hideKeyboardShortcutsButton?: boolean;
    /** Hide the in-document search button. Always hidden while `dom` is unset. */
    hideSearch?: boolean;
    /** Hide the menu entry that shows or hides the `passiveReferences` highlight. */
    hideExtractedTokensToggle?: boolean;
    /** Hide the zoom-in, zoom-out and reset-zoom buttons, and turn off their keyboard shortcuts. */
    hideZoom?: boolean;
    /** Hide the rotate-page button, and turn off its keyboard shortcut. */
    hideRotate?: boolean;
    /** Hide the page navigator. */
    hidePageNavigation?: boolean;
    /**
     * Show a "Download document" menu entry that saves the `document` the element was given.
     * Hidden while `document` is unset. @default false
     */
    showDownloadButton?: boolean;
}

/**
 * Fine-grained configuration for the document viewer. The same shape the Validation Station and
 * Classification Station elements take as their document-viewer options.
 */
export interface DocumentViewerOptions {
    floatingButtonsOptions?: DocumentViewerFloatingButtonsOptions;
    /**
     * Auto-rotate a page when a rotation type is detected across a proportion of the page's
     * sections greater than this threshold.
     *
     * Accepted values: (0,1]. @default 0.7
     */
    autoRotationThreshold?: number;
    /**
     * Disable text/area selection. Also hides the interaction-type button, which only switches
     * selection modes.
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

// ─── Page navigation ──────────────────────────────────────────────────────────

export type GoToPageTarget = number | 'next' | 'previous' | 'first' | 'last';

/**
 * Programmatic page-navigation command.
 *
 * Set as a JS property and assign a NEW object reference on every call — re-assigning the same
 * reference does not navigate again. A command assigned before the element is `ready` is queued
 * and runs once it is.
 */
export interface GoToPage {
    /**
     * Page to navigate to. A number is a 1-based page number; the keywords move relative to the
     * current page (`next`/`previous`) or to the document bounds (`first`/`last`). Out-of-range
     * numbers are clamped to the first/last page.
     */
    target: GoToPageTarget;
    /** Scroll behavior used to bring the page into view. @default 'instant' */
    behavior?: ScrollBehavior;
}

export interface GoToPageResult {
    success: boolean;
    error?: string;
    /** The resolved 1-based page number after clamping, or -1 when the command failed. */
    pageNumber: number;
}

// ─── Load error ───────────────────────────────────────────────────────────────

/** Why the viewer could not load its `document`, as `loadError` emits it. */
export interface DocumentViewerLoadError {
    /** The failure, such as `HTTP 404` for a download or the PDF reader's message; not for display. */
    message: string;
}

// ─── Selection ────────────────────────────────────────────────────────────────

/** What the user selected in the viewer, as `referenceSelect` emits it. */
export interface DocumentViewerSelection {
    /** The selected words, in reading order, separated by spaces. */
    text: string;
    /**
     * Where the selection is, in the shape a DU extraction value's `Reference` takes: one token per
     * page, each box as `[top, left, width, height]` in page units. Empty `Tokens` when the
     * selection was cleared.
     */
    reference: ResultsContentReference;
}

/** A click on a highlighted reference, as `referenceClick` emits it. */
export interface DocumentViewerReferenceClick {
    /** The `highlightReference`, or one of the `passiveReferences`, as the host assigned it. */
    reference: ResultsContentReference;
}

// ─── Events ───────────────────────────────────────────────────────────────────

/** Maps every custom-event name the element emits to the type carried in `CustomEvent.detail`. */
export interface IDocumentViewerWcEventMap {
    /** Fires once the document is rendered. */
    ready: boolean;
    /** Fires once the document is rendered. Detail is the total number of pages. */
    pageCountChange: number;
    /** Fires when the visible page changes (scroll or `goToPage`). Detail is the 1-based page number. */
    currentPageChange: number;
    /** Fires when the viewer switches to the text view (`true`) or back to the page view (`false`). */
    textModeChange: boolean;
    /** Result of the `goToPage` command. */
    goToPageResult: GoToPageResult;
    /** Fires when the user selects words, or clears the selection. */
    referenceSelect: DocumentViewerSelection;
    /**
     * Fires while `clickableHighlights` is set, when the user clicks a word of `highlightReference`
     * or of one of the `passiveReferences` in the page view. Where they overlap, `highlightReference`
     * wins. A drag is not a click. The text view fires no `referenceClick`.
     */
    referenceClick: DocumentViewerReferenceClick;
    /**
     * Fires when the user asks to move the viewer to the other side of the host's layout. The
     * element does not move itself; the host decides.
     */
    switchPanelSides: void;
    /**
     * Fires when the user's "Download document" menu action (`floatingButtonsOptions.showDownloadButton`)
     * could not save a copy of `document`. Unrelated to loading `document` for display. The element
     * shows no message; the host decides.
     */
    saveDocumentFailed: void;
    /**
     * Fires when `document` could not be loaded for display: its download failed, or it is not a
     * file the viewer can read. Fires on every failed load, Retry included. The element shows the
     * error with a Retry button itself. A password-protected PDF is not a load error either: the
     * element asks for its password. An image that cannot be decoded is not a load error: its
     * page shows an error of its own, as a PDF page that fails to render does.
     */
    loadError: DocumentViewerLoadError;
}

// ─── Element interfaces ───────────────────────────────────────────────────────

/**
 * Strongly-typed interface for `<ui-du-document-viewer-wc-element>`.
 *
 * Object-valued inputs must be assigned as JS properties, not HTML attributes: Angular Elements
 * cannot deserialise object JSON from attributes.
 */
export interface IDocumentViewerWcElement extends HTMLElement {
    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI; an unsupported one is ignored. @default 'en' */
    language: string;
    /** Which viewer controls show and how selection behaves. */
    options: DocumentViewerOptions | undefined;
    /**
     * Makes highlighted references clickable in the page view: a click on one fires
     * `referenceClick`. With `options.disableSelection`, the click also keeps `highlightReference`
     * instead of clearing it. The text view is not covered.
     * Also settable as the `clickable-highlights` attribute. @default false
     */
    clickableHighlights: boolean;
    /**
     * The grid the boxes of every reference are measured on: this many units across each page and
     * down it, whatever the page's size. With `1000`, a box of `[100, 250, 500, 20]` starts a tenth
     * of the page from the top and a quarter from the left, and is half the page wide. Unset, boxes
     * are in the page's own units: the `dom`'s, or PDF points when a PDF renders without a `dom`.
     * It applies to `highlightReference`, `passiveReferences` and `outlineReference`, and to the
     * reference a `referenceSelect` carries, whose `PageWidth` and `PageHeight` are then the scale.
     * Also settable as the `reference-scale` attribute. Anything but a number above 0 leaves it unset.
     */
    referenceScale: number | undefined;

    // ── Content inputs ────────────────────────────────────────────────────────

    /**
     * The digitized document. Required, except when `document` is a PDF: that renders without it,
     * with no words to select or search and no text view.
     */
    dom: DocumentEntity | undefined;
    /**
     * The original document. Enables the page view. One of:
     * - a URL: a data URL, a `blob:` URL, or an http(s) URL;
     * - a {@link DocumentViewerUrl}, `{ url, authToken?, password? }`: a URL the viewer downloads
     *   with a bearer token, and the password of a password-protected PDF;
     * - a PDF's bytes, as an `ArrayBuffer` or a `Uint8Array` (the element keeps a copy);
     * - a `Blob` or `File`: a PDF, or an image when its `type` starts with `image/`;
     * - a {@link DocumentViewerFile}, `{ data, password? }`: bytes or a `Blob`, with the password of
     *   a password-protected PDF.
     *
     * A password-protected PDF with no password, or a wrong one, shows a password form in place of
     * the document; the element opens it with what the user types. It does not fire `loadError`.
     *
     * A `blob:` or http(s) URL is downloaded once, in full, and read as the type its response names
     * (an image for `image/*`, a PDF otherwise), so a URL needs no file extension. Without `dom`,
     * only a PDF renders.
     */
    document: DocumentViewerSource | undefined;
    /** The document text. Enables the text view, which needs `dom`; with `document` too, the viewer can switch. */
    text: string | undefined;

    // ── Command inputs ────────────────────────────────────────────────────────

    /**
     * The content to highlight and scroll to, such as the `Reference` of the extraction value a
     * sibling element selected. `null` clears the highlight.
     */
    highlightReference: ResultsContentReference | null | undefined;
    /**
     * The content drawn as a passive highlight, such as the `Reference` of every extracted value.
     * The user can hide it from the viewer's menu, unless `hideExtractedTokensToggle` is set.
     */
    passiveReferences: readonly ResultsContentReference[] | null | undefined;
    /**
     * The content to outline, such as the `Reference` of the value the user hovers in a sibling
     * element. `null` clears the outline.
     */
    outlineReference: ResultsContentReference | null | undefined;
    /** Navigate to a page. Assign a new `GoToPage` reference for every navigation. */
    goToPage: GoToPage | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IDocumentViewerWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IDocumentViewerWcEventMap[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IDocumentViewerWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IDocumentViewerWcEventMap[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Strongly-typed interface for `<ui-du-document-viewer-wc-persistent-element>`: the same element,
 * kept alive across DOM detachment (portals, tab switches). Call `forceDestroy()` when removing it
 * for good, or the inner component leaks.
 */
export interface IPersistentDocumentViewerWcElement extends IDocumentViewerWcElement {
    forceDestroy(): void;
}

// ─── JSX ──────────────────────────────────────────────────────────────────────

/**
 * Props for `<ui-du-document-viewer-wc-element>` in React JSX.
 *
 * React 18 sets JSX props as attributes, so assign the object inputs (`dom`, `options`, a non-string
 * `document`, `highlightReference`, `passiveReferences`, `outlineReference`, `goToPage`) through a
 * `ref` there. React 19 sets them as properties.
 */
export interface IDocumentViewerWcJsxProps {
    id?: string;
    className?: string;
    class?: string;
    style?: string | Record<string, string | number>;
    title?: string;
    role?: string;
    tabIndex?: number;
    part?: string;
    slot?: string;
    hidden?: boolean;
    [dataAttr: `data-${string}`]: string | number | boolean | null | undefined;
    [ariaAttr: `aria-${string}`]: string | number | boolean | null | undefined;
    theme?: WcTheme;
    language?: string;
    options?: DocumentViewerOptions;
    clickableHighlights?: boolean;
    referenceScale?: number;
    dom?: DocumentEntity;
    document?: DocumentViewerSource;
    text?: string;
    highlightReference?: ResultsContentReference | null;
    passiveReferences?: readonly ResultsContentReference[] | null;
    outlineReference?: ResultsContentReference | null;
    goToPage?: GoToPage;
}

/** Props for `<ui-du-document-viewer-wc-persistent-element>` in React JSX. */
export type IPersistentDocumentViewerWcJsxProps = IDocumentViewerWcJsxProps;

// ─── Global type augmentations ────────────────────────────────────────────────

declare global {
    interface HTMLElementTagNameMap {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        'ui-du-document-viewer-wc-element': IDocumentViewerWcElement;
        // eslint-disable-next-line @typescript-eslint/naming-convention
        'ui-du-document-viewer-wc-persistent-element': IPersistentDocumentViewerWcElement;
    }

    namespace React {
        namespace JSX {
            interface IntrinsicElements {
                // eslint-disable-next-line @typescript-eslint/naming-convention
                'ui-du-document-viewer-wc-element': IDocumentViewerWcJsxProps;
                // eslint-disable-next-line @typescript-eslint/naming-convention
                'ui-du-document-viewer-wc-persistent-element': IPersistentDocumentViewerWcJsxProps;
            }
        }
    }
}
