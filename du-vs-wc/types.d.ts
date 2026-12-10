/**
 * Public TypeScript types for `@uipath/du-validation-station-wc`.
 *
 * Covers the **standalone** web components exposed by this package:
 *
 *   Full validation station (fields panel + PDF/document viewer):
 *     <ui-du-validation-station-standalone-wc-element>
 *     <ui-du-validation-station-standalone-wc-persistent-element>
 *
 *   Fields form (fields panel only, no document viewer):
 *     <ui-du-fields-form-standalone-wc-element>
 *     <ui-du-fields-form-standalone-wc-persistent-element>
 *
 *   Table editor (single-table editor only, no document viewer):
 *     <ui-du-table-editor-standalone-wc-element>
 *     <ui-du-table-editor-standalone-wc-persistent-element>
 *
 *   Document viewer (viewer only, no fields form):
 *     <ui-du-document-viewer-standalone-wc-element>
 *     <ui-du-document-viewer-standalone-wc-persistent-element>
 *
 *   Document-type field (document-type selector only):
 *     <ui-du-document-type-field-standalone-wc-element>
 *     <ui-du-document-type-field-standalone-wc-persistent-element>
 *
 * None of the standalone variants make HTTP calls. The consumer provides
 * all document data as JS properties.
 *
 * The validation-station and fields-form elements handle persistence
 * via the `saveValidatedDataRequest` / `saveValidatedDataAsDraftRequest` /
 * `saveExceptionReportRequest` events.
 *
 * The fields-form element is a form-only subset of the full
 * validation-station element: it omits the document-viewer data inputs
 * (`dom`, `text`, `original`) and the panel layout events
 * (`fieldsPanelWidthChanged`, `fieldsPanelSideChanged`).
 *
 * The table editor element renders a single extracted table for
 * inline editing. It is edit-only: it has no save action and emits no
 * save-request events — the host persists edits by listening to the change
 * events (`fieldValueChanged`, `extractionResultChanged`, `dirty`). It renders
 * a table only while a table field is selected in the store — selected by the
 * host via `selectAndFocusFieldValueByPath`, or mirrored from a sibling element
 * sharing the same `instance-id`; otherwise it renders empty. It also exposes a
 * PDF table-selection round-trip (`tableSelectionEvent` out, `applyTableSelection`
 * in) for hosts that supply their own region picker.
 */

import { Criticality, DocumentEntity, DocumentTaxonomy, ExtractionResult, LogicalOperator, ResultsDataPoint, ResultsValue } from '@uipath/uipath-typescript/document-understanding';

// ─── Field-value details ──────────────────────────────────────────────────────

/**
 * Details of the selected field and value, emitted in `fieldValueSelected`
 * and `fieldValueChanged` events.
 *
 * `Field` and `FieldValue` carry the underlying UiPath Document Understanding
 * SDK contracts (`@uipath/uipath-typescript`).
 */
export interface IFieldValueDetailsDto {
    Field: ResultsDataPoint;
    FieldValueIndex: number;
    FieldValue?: ResultsValue;
}

// ─── Business-rule evaluation ─────────────────────────────────────────────────

/**
 * The evaluated result of a rule set for a value with given Index in Field.
 * Index is -1 if Field has no extracted value.
 */
export interface EvaluatedBusinessRulesForFieldValueDto {
    FieldId: string;
    ParentFieldId?: string;
    FieldName: string;
    /**
     * The index of the value when a field is multi-value; the row index
     * when the field is a table; -1 for rules defined on fields without a
     * value.
     */
    Index: number;
    IsValid: boolean;
    Criticality: Criticality;
    LogicalOperator: LogicalOperator;
    Rules: EvaluatedBusinessRuleDetailsDto[];
}

export interface EvaluatedBusinessRuleDetailsDto {
    RuleName: string;
    RuleMessage: string;
    IsValid: boolean;
}

/**
 * A single invalid business rule surfaced by the business-rules panel,
 * carried in the `businessRuleClick` event. `level` reflects the rule-set
 * criticality (`'error'` for `Must`, otherwise `'warning'`); `messageKey` /
 * `messageParams` are the i18n key and interpolation params for the rule message.
 */
export interface BusinessRuleModel {
    id: string;
    fieldId: string;
    fieldValueIndex: number;
    level: 'info' | 'error' | 'warning' | 'success';
    messageKey: string;
    messageParams: object;
}

// ─── Configuration inputs ─────────────────────────────────────────────────────

/** Customization payload accepted by the standalone validation-station elements. */
export interface ICustomizationInfoDTO {
    /** Global validation-station feature and display customizations. */
    FeatureCustomization?: IFeatureCustomization | null;
    /** Help-panel content and behavior customizations. */
    HelpCustomization?: IHelpCustomizationDTO | null;
    /** Per-document-type field customizations. */
    DocumentTypeCustomizations?: IDocumentTypeCustomizationDTO[] | null;
}

export type SelectionModeCustomization = 'Tokens' | 'Area' | 'UserChoice';

export type DisplayMode = 'classic' | 'compact' | 'modern';

/** Theme id accepted by the `theme` input. `future-light` and `future-dark` are the Apollo Modern themes. */
export type WcTheme = 'light' | 'dark' | 'light-hc' | 'dark-hc' | 'future-light' | 'future-dark';

export interface IFeatureCustomization {
    /** Hides the document viewer's OCR language dropdown, leaving the selected language on display (both modes). */
    DisableLanguageSelection?: boolean;
    /** Hides the "Report as exception" action from the fields form (both modes). */
    DisableReportException?: boolean;
    /** Turns the keyboard shortcuts off for every user, overriding the user's own setting: no shortcut responds, no shortcut hint is shown, and the document viewer menu drops its "Show available keyboard shortcuts" entry; the viewer's own zoom, rotate and search keys still work (both modes). */
    DisableKeyboardShortcuts?: boolean;
    /** The document viewer's initial selection tool; the user can still switch tools afterwards (both modes). */
    DefaultSelectionMode?: SelectionModeCustomization;
    /** Has no effect in the current version. */
    DisableFieldCrops?: boolean;
    /** @deprecated Renamed to `IgnoreConfidence`. Still honored: either flag on its own takes confidence out of the experience (both modes). */
    HideConfidence?: boolean;
    /** Takes confidence out of the experience: no confidence indicator, no confidence rows in the value's hover breakdown, and confidence no longer makes a value count as an issue; broken business rules and failed extraction validation still flag the value (both modes). */
    IgnoreConfidence?: boolean;
    /** Anchor selection is disabled unless this flag is set to `false` explicitly; an absent flag disables it too (both modes). */
    DisableAnchorSelectionMode?: boolean;
    /** Seeds the confidence-threshold slider once, as a percentage from 0 to 100 (classic mode only). */
    FieldsValidationConfidence?: number | null;
    /** Adds the text-direction and reverse-words actions for right-to-left text extracted in the wrong order (both modes). */
    EnableRTLFeatures?: boolean;
    /** Selects the display mode; omitted, it keeps the compact default. The validation-station element honors every value; the fields-form, table-editor and doc-type-field elements honor `'modern'` and render compact otherwise; other elements always render compact. */
    DisplayMode?: DisplayMode;
    /** Runs the document viewer text-only, without the page image and without token creation on the canvas (both modes). */
    TextOnlyMode?: boolean;
    /** Hides the per-value, per-row and per-cell confirmation checkboxes; purely visual, the submit flow is unchanged (compact mode only). */
    HideConfirmationCheckboxes?: boolean;
    /** Hides the "Highlight instance" action from a field group row's menu in the fields list (compact mode only). */
    HideHighlightRow?: boolean;
    /**
     * Lets a field group of simple fields be shown as a table and edited in the table editor (compact mode only).
     * A group opens as a table when its taxonomy says so — `Metadata: [{ Key: 'DisplayAsTable', Value: 'true' }]` on a
     * UiPath field group, `"x-uipath-display-settings": { "tableView": true }` on an IXP group property — and the user
     * can still switch it back. @default true
     */
    EnableFieldGroupTableView?: boolean;
    /** Hides the READ-ONLY indicator at the bottom of the fields list while the component is in readonly mode (both modes). */
    HideReadonlyModeIndicator?: boolean;
    /** Shows the prediction diff (compact mode only): the predicted value under each value that differs, a corner marker on every value that departs from the prediction, and a warning on field groups, rows and tables containing one. Needs `predictedExtractionResult`. */
    EnablePredictionDiff?: boolean;
    /** Adds (`true`) or removes (`false`) "Mark reference as missing" in the value and table-cell action menus, whatever the platform enables (both modes). */
    EnableMarkReferenceAsMissing?: boolean;
    /** Draws the words of a not-yet-confirmed value with a faint tint of the field color and an underline instead of the filled highlight; confirmed values keep the fill (both modes). */
    DistinguishUnconfirmedValues?: boolean;
    /** The field-list filters a validator starts with, in place of the ones they last used; they can still change them (compact and modern modes). */
    FieldListFilters?: IFieldListFiltersDTO | null;
}

/** The state the field-list filters are in when a document opens; a filter whose member is omitted is off. */
export interface IFieldListFiltersDTO {
    /** `true` turns on the "Hide fields: Confirmed" filter, which hides the confirmed fields. */
    HideConfirmed?: boolean;
    /** `true` turns on the "Hide fields: Not extracted" filter, which hides the fields with no extracted value. */
    HideEmpty?: boolean;
    /** `true` turns on the "Hide fields: With no flagged issues" filter, which hides the fields with no flagged issues. */
    HideNoIssues?: boolean;
    /**
     * Pre-fills the "Show only specific fields" search: the taxonomy field ids (`FieldId`) to show,
     * so the list shows only those fields. Ids that do not belong to the open document's type are
     * ignored; empty, `null` or omitted shows every field.
     */
    SelectedFieldIds?: string[] | null;
}

export interface IHelpCustomizationDTO {
    ExplanationText: string | null;
    ShowExplanationOnStartup: boolean;
    HideHotkeyDialogGroups: string[] | null;
}

export interface IDocumentTypeCustomizationDTO {
    DocumentTypeId: string;
    FieldCustomizations: IFieldCustomizationDTO[];
}

export interface IFieldCustomizationDTO {
    FieldId: string;
    EditReferenceCapabilities: EditReferenceCapabilitiesDTO[];
    DefaultValue: string | null;
}

export type EditReferenceCapabilitiesDTO = 'Tokens' | 'Area' | 'Anchor';

/**
 * Controls the field-filter toolbar of the fields form — the `Hide fields`
 * menu, the field search and the reset button.
 *
 * Every flag only ever removes UI. A hidden hide-filter also stops filtering: a
 * value persisted from an earlier session is ignored rather than left applied with
 * no control left to clear it. `hideBar` removes the whole toolbar and makes
 * search/selection filtering inert with it. Hiding all three hide-filters drops the
 * `Hide fields` menu button, leaving search and reset.
 *
 * @example
 * ```ts
 * element.options = { fieldFilterOptions: { hideBar: true } };
 * ```
 */
export interface FieldFilterOptions {
    /** Hides the entire field-filter toolbar and stops all field filtering. */
    hideBar?: boolean;
    /** Hides the `Confirmed` entry of the `Hide fields` menu. */
    hideConfirmed?: boolean;
    /** Hides the `Not extracted` entry of the `Hide fields` menu. */
    hideNotExtracted?: boolean;
    /** Hides the `With no flagged issues` entry of the `Hide fields` menu. */
    hideNoFlaggedIssues?: boolean;
}

/**
 * What a host uses the station for. See {@link IValidationStationOptions.intendedUse}.
 */
export type ValidationStationIntendedUse =
    | 'extraction-validation'
    | 'document-annotation';

export interface IValidationStationOptions {
    /**
     * What the host uses the station for: `'extraction-validation'` when a reviewer checks
     * extracted data before automation acts on it, `'document-annotation'` when an annotator
     * produces the reference data a model learns from.
     *
     * Tunes the wording and the in-feature actions of features that are already on. It never
     * turns a feature on or off; the other options and the customization flags do that.
     * Unknown values behave as the default.
     *
     * @default 'extraction-validation'
     * @example
     * element.options = { intendedUse: 'document-annotation' };
     */
    intendedUse?: ValidationStationIntendedUse;
    hideSubmitButton?: boolean;
    /**
     * Hides the Discard button in the fields panel footer and turns off its keyboard shortcut.
     * A host that triggers discard itself is unaffected.
     */
    hideDiscardButton?: boolean;
    hideReportAsExceptionButton?: boolean;
    /** Hides the document type field. Defaults to `true` for an IXP taxonomy, `false` otherwise. */
    hideDocumentTypeField?: boolean;
    hideFields?: boolean;
    /**
     * If true, the fields form hides its built-in business-rules panel.
     * Use when the host renders the rules separately (e.g. the standalone
     * business-rules-panel web component).
     */
    hideBusinessRules?: boolean;
    /**
     * In compact mode, message shown under the "No taxonomy defined" title when the selected document type has no fields.
     * Rendered verbatim — pass text already localized for the user. When unset or empty, a default about
     * there being no fields to validate is shown.
     *
     * @example
     * options = { emptyTaxonomyMessage: 'To generate predictions, the taxonomy must have field groups and fields defined.' };
     */
    emptyTaxonomyMessage?: string;
    /** @default 'left' */
    fieldsSectionPosition?: 'left' | 'right';
    /** Trims or removes the field-filter toolbar. */
    fieldFilterOptions?: FieldFilterOptions;
    /** @default true */
    enableUserPreferences?: boolean;
    userPreferencesKeySuffix?: string;
    /**
     * Width the fields panel starts at, as a percentage (0-100) of the element.
     * Takes precedence over `defaultFieldsAreaWidth`.
     *
     * A width the user has already dragged wins over both (unless
     * `enableUserPreferences` is false), and the panel is always kept within
     * 30-80% of the element.
     *
     * @example
     * element.options = { defaultFieldsAreaPercentage: 40 }; // 40% fields, 60% viewer
     */
    defaultFieldsAreaPercentage?: number;
    /**
     * Width the fields panel starts at, in pixels. Ignored when
     * `defaultFieldsAreaPercentage` is set.
     *
     * @example
     * element.options = { defaultFieldsAreaWidth: 576 };
     */
    defaultFieldsAreaWidth?: number;
    /**
     * If true, `extractionResultChanged` will emit on every internal state
     * change (mapped to ExtractionResult).
     */
    emitDtoStateChanges?: boolean;
    /**
     * Configuration for the embedded document viewer. This is the same
     * {@link DocumentViewerOptions} object the standalone document-viewer element
     * accepts, so one configuration drives both elements.
     *
     * @example
     * element.options = {
     *     documentViewerOptions: {
     *         floatingButtonsOptions: {
     *             hideLanguageSelect: true,
     *             hideExtractedTokensToggle: true,
     *         },
     *     },
     * };
     */
    documentViewerOptions?: DocumentViewerOptions;
}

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
    /**
     * Hide the language dropdown entirely. Distinct from the `DisableLanguageSelection`
     * customization, which leaves the dropdown visible but disabled.
     */
    hideLanguageSelect?: boolean;
    /** Hide the zoom-in, zoom-out and reset-zoom buttons, and turn off their keyboard shortcuts. */
    hideZoom?: boolean;
    /** Hide the rotate-page button, and turn off its keyboard shortcut. */
    hideRotate?: boolean;
    /** Hide the page navigator. */
    hidePageNavigation?: boolean;
    /**
     * Show a "Download document" entry in the viewer's burger menu, which saves the original file
     * the viewer was given. Hidden for a text-only document. @default false
     */
    showDownloadButton?: boolean;
}

/** Fine-grained configuration for the document-viewer element. */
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
     * Set to true to hide the popover listing the fields that reference a word
     * in the document. Selecting words is unaffected.
     */
    hideReferencedFieldsPopover?: boolean;
    /**
     * The name of the document, such as `invoice.pdf`. "Download document" saves the file under
     * this name: folders and the characters a file system rejects are removed, and the extension of
     * the file's type is added when the name does not end with it. @default 'document', with that
     * extension
     */
    documentName?: string;
}

// ─── Path-based inputs ────────────────────────────────────────────────────────

export interface ExtractedPathSegment {
    fieldName: string;
    valueIndex: number;
}

export interface FieldValueUpdate {
    Value: string;
    DeleteReference: boolean;
    Confidence: number;
    OperatorConfirmed: boolean;
}

export interface SetFieldValueByPath {
    path: ExtractedPathSegment[];
    update: Partial<FieldValueUpdate>;
}

export interface SelectAndFocusFieldValueByPath {
    path: ExtractedPathSegment[];
}

export interface DeleteFieldValueByPath {
    path: ExtractedPathSegment[];
}

// ─── Action-result outputs ────────────────────────────────────────────────────

export interface IVsWcActionResultOutput {
    success: boolean;
    error?: string;
}

export type ISaveResult = IVsWcActionResultOutput;
export type SetFieldValueByPathResult = IVsWcActionResultOutput;
export type SelectAndFocusFieldValueByPathResult = IVsWcActionResultOutput;
export type DeleteFieldValueByPathResult = IVsWcActionResultOutput;

// ─── Document-viewer page navigation ──────────────────────────────────────────

export type GoToPageTarget = number | 'next' | 'previous' | 'first' | 'last';

/**
 * Programmatic page-navigation command for the document-viewer element.
 *
 * Set as a JS property (not an HTML attribute) and assign a NEW object reference
 * on every call — re-assigning the same reference will not re-trigger navigation.
 * Navigation only works after the element has emitted `ready`/`loaded`; a command
 * sent before then resolves to `{ success: false, error: 'Document is not ready' }`.
 */
export interface GoToPage {
    /**
     * Page to navigate to. A number is a 1-based page number; the keywords move
     * relative to the current page (`next`/`previous`) or to the document bounds
     * (`first`/`last`). Out-of-range numbers are clamped to the first/last page.
     */
    target: GoToPageTarget;
    /** Scroll behavior used to bring the page into view. @default 'instant' */
    behavior?: ScrollBehavior;
}

export interface GoToPageResult extends IVsWcActionResultOutput {
    /** The resolved 1-based page number after clamping, or -1 when the command failed. */
    pageNumber: number;
}

// ─── Standalone save-request payloads ─────────────────────────────────────────

/**
 * A document's taxonomy in the IXP representation: the output JSON Schema describing its fields.
 *
 * Discriminated by `properties` / `$defs`: a UiPath `DocumentTaxonomy` is PascalCase throughout
 * and never has them.
 */
export interface IXPTaxonomy {
    type?: string | string[];
    /** The document's fields and field groups, keyed by field name. */
    properties?: Record<string, unknown>;
    required?: string[];
    /** The field type declarations the `properties` reference. */
    $defs?: Record<string, unknown>;
}

/**
 * An extraction result in the IXP representation — both what an `IXPTaxonomy` document is
 * supplied as and what it validates back into.
 *
 * Discriminate on `output`: a UiPath `ExtractionResult` is PascalCase throughout and never has it.
 */
export interface IXPExtraction {
    /** The values, shaped by the `IXPTaxonomy` schema. */
    output: unknown;
    /** Citations keyed by RFC 6901 JSON Pointer, one entry per leaf value. */
    attribution: Record<string, {
        confidence?: number;
        sources?: {
            attachmentId?: string;
            /** 1-based. */
            pageNumber?: number;
            /**
             * The citation on the 0–1000 grid of each page axis.
             * @deprecated Read only from a source without `references`, located against the document's `dom`; written for
             * words only, for consumers that still read it.
             */
            boundingBoxes?: { xMin: number; xMax: number; yMin: number; yMax: number }[];
            /** The page's size in page units; `null` when it is unknown. */
            pageWidth?: number | null;
            pageHeight?: number | null;
            /**
             * The citation in page units: one entry per cited word, or per drawn area. When any source of an extraction
             * carries them, its values load without waiting for the document. Written on every save.
             */
            references?: {
                kind: 'word' | 'area';
                /** `[top, left, width, height]`, in page units. */
                box: [number, number, number, number];
                /** A word's OCR confidence; `null` when the OCR gave none, absent on an area. */
                ocrConfidence?: number | null;
            }[];
        }[];
    }>;
}

/**
 * An {@link IXPExtraction} together with the reviewer's state — what an IXP document's
 * `extractionResult` is supplied as and what `extractionResultChanged` emits. A bare
 * `IXPExtraction` is one with nothing confirmed.
 */
export interface IXPReviewedExtraction extends IXPExtraction {
    /**
     * RFC 6901 JSON Pointers, in the `attribution` key space, of the values the reviewer confirmed.
     * Supplied, a leaf's pointer confirms that value and a row's pointer (`/Items/2`) or a group's
     * confirms every value under it, or the group itself when it has no rows; pointers naming
     * nothing are ignored. Emitted, the list holds one leaf pointer per confirmed value, including
     * confirmed empty ones, plus the pointer of each confirmed group with no rows.
     */
    confirmations?: string[];
}

/**
 * The representation a standalone element's document is supplied in, and so emitted back in:
 * `'du'` for the UiPath SDK contracts, `'ixp'` for {@link IXPTaxonomy} + {@link IXPExtraction}.
 *
 * The element, event-map and save-payload types take it as a type parameter, defaulting to
 * both. Declare it on the element's type to narrow every input and emitted payload together:
 *
 * @example
 * const ref = useRef<IValidationStationStandaloneWcElement<'ixp'>>(null);
 * ref.current?.addEventListener('extractionResultChanged', (e) => save(e.detail.output));
 */
export type VsRepresentation = 'du' | 'ixp';

/** The extraction result type of representation `R`. */
export type ExtractionOf<R extends VsRepresentation> = R extends 'ixp' ? IXPExtraction : ExtractionResult;

/** The extraction result type of representation `R`, with the reviewer's state where the representation carries it. */
export type ReviewedExtractionOf<R extends VsRepresentation> = R extends 'ixp' ? IXPReviewedExtraction : ExtractionResult;

/** The taxonomy type of representation `R`. */
export type TaxonomyOf<R extends VsRepresentation> = R extends 'ixp' ? IXPTaxonomy : DocumentTaxonomy;

/**
 * Payload of the `saveValidatedDataRequest` event.
 *
 * `automaticExtractionResult` and `taxonomy` carry UiPath Document Understanding SDK contracts
 * from `@uipath/uipath-typescript`, and so does `validatedData` unless the document was supplied
 * in the IXP representation.
 */
export interface IVsSaveValidatedDataRequest<R extends VsRepresentation = VsRepresentation> {
    documentId: string;
    /**
     * The extraction result after user edits — an {@link IXPExtraction} when the document was
     * supplied in the IXP representation, which saves back in the representation it arrived in.
     * It carries no `confirmations`: a submit confirms every value.
     */
    validatedData: ExtractionOf<R>;
    /** The automatic (pre-edit) extraction result. Always `null` for an IXP document. */
    automaticExtractionResult: (R extends 'ixp' ? never : ExtractionResult) | null;
    /** The taxonomy for this document. Always `null` for an IXP document. */
    taxonomy: (R extends 'ixp' ? never : DocumentTaxonomy) | null;
}

/** Payload of the `saveValidatedDataAsDraftRequest` event. */
export interface IVsSaveValidatedDataAsDraftRequest<R extends VsRepresentation = VsRepresentation> {
    documentId: string;
    /** The extraction result after user edits, in the representation the document was supplied in. */
    validatedData: ReviewedExtractionOf<R>;
}

/**
 * Payload of the `saveExceptionReportRequest` event.
 *
 * `exceptionReport` carries the IReportAsExceptionDTO shape; cast when
 * forwarding to your backend.
 */
export interface IVsSaveExceptionReportRequest {
    documentId: string;
    /** Type: IReportAsExceptionDTO */
    exceptionReport: unknown;
}

// ─── Event maps ───────────────────────────────────────────────────────────────

/**
 * Context carried by an `indicator-overlay-show` message: a value-indicator's confidence /
 * broken-rule state plus the trigger's viewport rect, so a host can render and position its own
 * popover. Confidences are 0–1, or null when not applicable.
 */
export interface IVsIndicatorOverlayContext {
    /** The indicator trigger's bounding rect, in viewport coordinates. */
    anchorRect: { top: number; left: number; right: number; bottom: number; width: number; height: number };
    extractionConfidence: number | null;
    extractionConfidenceThreshold: number;
    ocrConfidence: number | null;
    ocrConfidenceThreshold: number;
    isConfirmed: boolean;
    brokenRulesCriticality: 'Must' | 'Should' | null;
}

// ─── Message bus ────────────────────────────────────────────────────────────────
//
// The VS web components publish typed messages on a single `ui-du-vs-wc-message` CustomEvent
// (the WC message bus). Every message derives from `IVsWcBaseMessage` — narrow on `type` to read
// the payload, and use `instanceId` to tell instances apart when several WCs share a listener.

/** Base shape of every message on the VS WC message bus. */
export interface IVsWcBaseMessage {
    /** Discriminator; narrow on this to read the message payload. */
    type: string;
    /** Id of the WC instance that emitted the message (from STORE_INSTANCE_ID_TOKEN). */
    instanceId: number;
}

/** A value-indicator's overlay opened (hover/focus). */
export interface IVsIndicatorOverlayShowMessage extends IVsWcBaseMessage {
    type: 'indicator-overlay-show';
    context: IVsIndicatorOverlayContext;
}

/** A value-indicator's overlay closed (or the indicator was destroyed while open). */
export interface IVsIndicatorOverlayHideMessage extends IVsWcBaseMessage {
    type: 'indicator-overlay-hide';
}

/**
 * Asks the host to focus this field in its taxonomy definition view. Published by the "Edit
 * instructions" link on a prediction-diff warning (field, field group, row or table), which shows
 * only when `options.intendedUse` is `'document-annotation'`.
 */
export interface IVsTaxonomyFieldFocusRequestMessage extends IVsWcBaseMessage {
    type: 'taxonomy-field-focus-request';
    /** Document type the field belongs to. */
    documentTypeId: string;
    /**
     * Taxonomy ids from the outermost field group or table down to the field, document type excluded;
     * a top-level field or table is a single id. For an IXP taxonomy each is the property's
     * `x-uipath-field-id` or `x-uipath-field-group-id`.
     */
    fieldIds: string[];
}

/** Union of every message published on the VS WC message bus. */
export type IVsWcMessage =
    | IVsIndicatorOverlayShowMessage
    | IVsIndicatorOverlayHideMessage
    | IVsTaxonomyFieldFocusRequestMessage;

/**
 * Edit/state events common to every standalone VS-family web component — the full
 * validation-station element, the fields-form element, and the compact
 * table-editor element all emit these. Deliberately excludes `saveResult`: only
 * elements that expose a `save` command emit it (see `IVsWcCommonEventMap`); the
 * edit-only table editor does not.
 */
export interface IVsWcCommonStateEventMap<R extends VsRepresentation = VsRepresentation> {
    /** Fires once when the component has finished loading. */
    loaded: boolean;
    /** Fires when the user has unsaved changes (true) or the state is clean (false). */
    dirty: boolean;
    /** Fires when the user changes the document type. Detail is the new document type ID. */
    documentTypeChanged: string;
    /**
     * Fires on every extraction result change when `IValidationStationOptions.emitDtoStateChanges` is true.
     * Carries the result in the representation the document was supplied in: an
     * {@link IXPReviewedExtraction} for an IXP document, an `ExtractionResult` for a DU one.
     */
    extractionResultChanged: ReviewedExtractionOf<R>;
    /** Fires when the user selects a field value. */
    fieldValueSelected: IFieldValueDetailsDto;
    /** Fires when the user edits a field value. */
    fieldValueChanged: IFieldValueDetailsDto;
    /**
     * Fires after validation state is re-evaluated. Carries business rules as well as value-level
     * validation errors.
     */
    businessRulesEvaluated: EvaluatedBusinessRulesForFieldValueDto[];
    /** Result of the `setFieldValueByPath` command. */
    setFieldValueByPathResult: SetFieldValueByPathResult;
    /** Result of the `selectAndFocusFieldValueByPath` command. */
    selectAndFocusFieldValueByPathResult: SelectAndFocusFieldValueByPathResult;
    /** Result of the `deleteFieldValueByPath` command. */
    deleteFieldValueByPathResult: DeleteFieldValueByPathResult;
    /**
     * The VS WC message bus: a single composed event carrying typed messages (`detail.type`
     * discriminates, `detail.instanceId` identifies the emitting instance). Used today for the
     * value-indicator overlay — suppress the built-in overlay via
     * `::part(indicator-overlay) { display: none }` and render your own from these messages.
     */
    'ui-du-vs-wc-message': IVsWcMessage;
}

/**
 * Events common to the save-capable standalone VS-family elements — the full
 * validation-station element and the fields-form element. Adds the
 * `save`-command result to the shared edit/state events.
 */
export interface IVsWcCommonEventMap<R extends VsRepresentation = VsRepresentation> extends IVsWcCommonStateEventMap<R> {
    /** Result of a `save` command. */
    saveResult: ISaveResult;
}

/**
 * Events emitted by the standalone validation-station web component
 * that are also shared with the (internal) standard variant.
 *
 * Extends the common map with the document-viewer panel layout events that
 * only the full validation-station element (which renders a PDF viewer) emits.
 */
export interface IVsWcSharedEventMap<R extends VsRepresentation = VsRepresentation> extends IVsWcCommonEventMap<R> {
    /**
     * Fires when the component's validity changes. `true` when no `Must` rule set is broken and no
     * value-level validation error exists
     */
    isValid: boolean;
    /** Fires when the fields panel width changes. Detail is the width in pixels. */
    fieldsPanelWidthChanged: number;
    /** Fires when the fields panel moves to the other side of the document viewer. */
    fieldsPanelSideChanged: 'left' | 'right';
}

/** The standalone save-request events shared by every standalone VS-family element. */
export interface IVsWcSaveRequestEventMap<R extends VsRepresentation = VsRepresentation> {
    /** Emitted when the user saves. Handle this to call the ProcessExtractedData API. */
    saveValidatedDataRequest: IVsSaveValidatedDataRequest<R>;
    /** Emitted when the user saves as draft. */
    saveValidatedDataAsDraftRequest: IVsSaveValidatedDataAsDraftRequest<R>;
    /** Emitted when the user reports an exception. */
    saveExceptionReportRequest: IVsSaveExceptionReportRequest;
}

/**
 * Maps every custom-event name emitted by the standalone validation-station
 * web component to the type carried in CustomEvent.detail.
 *
 * The standalone variant emits API command events instead of making HTTP calls.
 */
export interface IValidationStationStandaloneWcEventMap<R extends VsRepresentation = VsRepresentation> extends IVsWcSharedEventMap<R>, IVsWcSaveRequestEventMap<R> {}

/**
 * Maps every custom-event name emitted by the standalone fields-form
 * web component to the type carried in CustomEvent.detail.
 *
 * Mirrors `IValidationStationStandaloneWcEventMap` minus the document-viewer
 * panel layout events (`fieldsPanelWidthChanged` / `fieldsPanelSideChanged`):
 * the compact form renders fields only, with no PDF viewer or resizable panel.
 */
export interface IFieldsFormStandaloneWcEventMap<R extends VsRepresentation = VsRepresentation> extends IVsWcCommonEventMap<R>, IVsWcSaveRequestEventMap<R> {}

/**
 * Maps every custom-event name emitted by the standalone table-editor
 * web component to the type carried in CustomEvent.detail.
 *
 * Edit-only: it shares the common edit/state events but emits no save-request
 * events and no `saveResult` — hence it extends `IVsWcCommonStateEventMap`, not
 * `IVsWcCommonEventMap`. Adds `tableSelectionEvent` for the PDF table-selection
 * round-trip.
 */
export interface ITableEditorStandaloneWcEventMap<R extends VsRepresentation = VsRepresentation>
    extends IVsWcCommonStateEventMap<R> {
    /**
     * Fires when the user starts/stops a PDF table selection from the editor's
     * extract controls; null when the selection is cancelled.
     * Type: IPDFTableSelectionInput | null
     */
    tableSelectionEvent: unknown;
    /**
     * Fires when the user closes the editor with the "Done" button. After this the
     * element renders empty until another table field is selected.
     */
    closed: void;
}

/**
 * Maps every custom-event name emitted by the standalone business-rules panel
 * web component to the type carried in CustomEvent.detail.
 *
 * Read-only panel: it surfaces the common edit/state events (so a host can observe
 * the shared store) but emits no save-request events and no `saveResult` — hence it
 * extends `IVsWcCommonStateEventMap`, not `IVsWcCommonEventMap`. Adds the two
 * panel-specific outputs.
 */
export interface IBusinessRulesPanelStandaloneWcEventMap extends IVsWcCommonStateEventMap<'du'> {
    /** Fires when the user expands (true) or collapses (false) the rules panel. */
    businessRulesToggle: boolean;
    /** Fires when the user clicks an evaluated rule. */
    businessRuleClick: BusinessRuleModel;
}

/**
 * Maps every custom-event name emitted by the standalone document-viewer
 * web component to the type carried in CustomEvent.detail.
 *
 * The document-viewer element renders only the document/text viewer (no fields
 * form, no save flow), so it does not share the common VS event map — it
 * defines its own viewer-centric outputs.
 *
 * `tokensSelect` carries an internal PDF-viewer shape (`IPDFToken[]`) that is
 * not part of the public WC type surface; it is exposed opaquely as `unknown[]`.
 */
export interface IDocumentViewerStandaloneWcEventMap {
    /** Fires when the inner document viewer is ready. */
    ready: boolean;
    /** Fires once the document/extraction data has finished loading. */
    loaded: boolean;
    /** Fires when the user selects tokens in the viewer. detail: IPDFToken[] */
    tokensSelect: unknown[];
    /** Fires when the viewer toggles between text and document (canvas) mode. */
    textModeChange: boolean;
    /** Result of the `selectAndFocusFieldValueByPath` command. */
    selectAndFocusFieldValueByPathResult: SelectAndFocusFieldValueByPathResult;
    /** Result of the `goToPage` command. */
    goToPageResult: GoToPageResult;
    /** Fires when the visible page changes (scroll or `goToPage`). Detail is the 1-based page number. */
    currentPageChange: number;
    /** Fires once the document is ready. Detail is the total number of pages. */
    pageCountChange: number;
}

/**
 * Maps every custom-event name emitted by the standalone document-type field
 * web component to the type carried in CustomEvent.detail.
 *
 * The doc-type field element is a lightweight selector: it emits only load state,
 * the selected document-type id, and panel open/close — no edit/save events.
 */
export interface IDocumentTypeFieldStandaloneWcEventMap {
    /** Fires once when extraction and rules have finished loading. */
    loaded: boolean;
    /** Fires when the user changes the document type. Detail is the new document type ID. */
    documentTypeChanged: string;
    /** Fires when the dropdown panel opens (true) or closes (false). */
    panelOpenChange: boolean;
}

// ─── Element interfaces ───────────────────────────────────────────────────────

/**
 * Internal base shared by the standalone VS element interfaces (the full
 * validation-station element and the fields-form element). Carries
 * the configuration inputs, command inputs, and typed event listeners common
 * to both.
 * @internal Consumers should use `IValidationStationStandaloneWcElement` or
 * `IFieldsFormStandaloneWcElement` directly.
 */
export interface IVsWcBaseElement<TEventMap> extends HTMLElement {
    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. @default 'en' */
    language: string;
    /** When true, the component renders in read-only mode. @default false */
    isReadonly: boolean;
    /** When true, a "Save as draft" action is available. @default false */
    enableSaveAsDraft: boolean;
    /** Fine-grained UI feature flags. */
    options: IValidationStationOptions;

    // ── Command inputs ────────────────────────────────────────────────────────
    //
    // Assigning a new object reference triggers the action.

    /** Trigger a save operation. Set { validate: true } to validate before saving. */
    save: { validate: boolean } | undefined;
    /** Trigger a discard-changes operation. Assign { value: true } to confirm. */
    discardChanges: { value: boolean } | undefined;
    /** Set field values by path. Listen to `setFieldValueByPathResult` for outcomes. */
    setFieldValueByPath: SetFieldValueByPath | undefined;
    /**
     * Select the field in the extraction panel by path; if the value has a
     * document reference, focus it in the PDF viewer. Listen to
     * `selectAndFocusFieldValueByPathResult` for the outcome.
     */
    selectAndFocusFieldValueByPath: SelectAndFocusFieldValueByPath | undefined;
    /** Delete a field value by path. Listen to `deleteFieldValueByPathResult` for outcomes. */
    deleteFieldValueByPath: DeleteFieldValueByPath | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof TEventMap>(
        type: K,
        listener: (event: CustomEvent<TEventMap[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof TEventMap>(
        type: K,
        listener: (event: CustomEvent<TEventMap[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Strongly-typed interface for `<ui-du-validation-station-standalone-wc-element>`.
 *
 * The standalone variant does not make HTTP calls. The consumer provides
 * document data as JS properties and handles API commands by listening
 * to `saveValidatedDataRequest` / `saveValidatedDataAsDraftRequest` /
 * `saveExceptionReportRequest`.
 */
export interface IValidationStationStandaloneWcElement<R extends VsRepresentation = VsRepresentation>
    extends IVsWcBaseElement<IValidationStationStandaloneWcEventMap<R>> {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Required before any data inputs are set. */
    documentId: string | undefined;

    // ── Data inputs (replace the HTTP fetches of the non-standalone variant) ──
    //
    // `taxonomy` + `extractionResult` are EITHER the UiPath SDK contracts OR the IXP
    // (JSON-Schema) representation — supply both in the same representation.

    /**
     * Taxonomy for this document: a UiPath `DocumentTaxonomy`, or an {@link IXPTaxonomy}
     * (the IXP output JSON Schema).
     */
    taxonomy?: TaxonomyOf<R>;
    /**
     * Initial extraction results: a UiPath `ExtractionResult`, or an {@link IXPReviewedExtraction}
     * matching an `IXPTaxonomy`. An IXP document saves back in the same representation — the
     * `saveValidatedDataRequest` event's `validatedData` is then an `IXPExtraction`.
     */
    extractionResult?: ReviewedExtractionOf<R>;
    /**
     * Predicted extraction result — the model output before any human edit, as opposed to
     * `extractionResult`, the result the user reviews and edits. In the same representation
     * as `extractionResult`. Optional; it enables features that compare against
     * the predicted extractions. Set `null` to clear it.
     */
    predictedExtractionResult?: ExtractionOf<R> | null;
    /** Document object model (digitized document). */
    dom: DocumentEntity;
    /** Plain text content of the document. */
    text: string | undefined;
    /** Customization configuration. Type: the exported ICustomizationInfoDTO. */
    customizationInfo: unknown;
    /** Original document as a base64 data URL. */
    original: string | undefined;
}

/**
 * Extends `IValidationStationStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive
 * portal detachments (e.g. tab switches). Call `forceDestroy()` when the
 * element is being permanently removed (`ngOnDestroy` / `useEffect`
 * cleanup / `componentWillUnmount`).
 */
export interface IPersistentValidationStationStandaloneWcElement<R extends VsRepresentation = VsRepresentation>
    extends IValidationStationStandaloneWcElement<R> {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

/**
 * Strongly-typed interface for `<ui-du-fields-form-standalone-wc-element>`.
 *
 * A form-only standalone variant: it renders the extraction fields panel
 * without the PDF/document viewer. Like the full VS standalone element it
 * makes no HTTP calls — the consumer supplies document data as JS properties
 * and handles persistence by listening to `saveValidatedDataRequest` /
 * `saveValidatedDataAsDraftRequest` / `saveExceptionReportRequest`.
 *
 * Differs from `IValidationStationStandaloneWcElement` by omitting the
 * document-viewer data inputs (`dom`, `text`, `original`) and the panel
 * layout events (`fieldsPanelWidthChanged` / `fieldsPanelSideChanged`).
 */
export interface IFieldsFormStandaloneWcElement<R extends VsRepresentation = VsRepresentation>
    extends IVsWcBaseElement<IFieldsFormStandaloneWcEventMap<R>> {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Required before any data inputs are set. */
    documentId: string | undefined;

    /**
     * Links this element's store to other fields-form elements: elements
     * that carry the same value mirror each other's edits and selection. Must be
     * set as the `instance-id` attribute before the element connects to the DOM —
     * it is read once at construction and is immutable thereafter. Omit for an
     * isolated store (the default).
     */
    instanceId: string | undefined;

    // ── Data inputs (replace the HTTP fetches of the non-standalone variant) ──
    //
    // `taxonomy` + `extractionResult` are EITHER the UiPath SDK contracts OR the IXP
    // (JSON-Schema) representation — supply both in the same representation.

    /**
     * Taxonomy for this document: a UiPath `DocumentTaxonomy`, or an {@link IXPTaxonomy}
     * (the IXP output JSON Schema).
     */
    taxonomy: TaxonomyOf<R>;
    /**
     * Initial extraction results: a UiPath `ExtractionResult`, or an {@link IXPReviewedExtraction}
     * matching an `IXPTaxonomy`. An IXP document saves back in the same representation — the
     * `saveValidatedDataRequest` event's `validatedData` is then an `IXPExtraction`.
     */
    extractionResult: ReviewedExtractionOf<R>;
    /**
     * Predicted extraction result — the model output before any human edit, as opposed to
     * `extractionResult`, the result the user reviews and edits. In the same representation
     * as `extractionResult`. Optional; it enables features that compare against
     * the predicted extractions. Set `null` to clear it.
     */
    predictedExtractionResult?: ExtractionOf<R> | null;
    /** Customization configuration. Type: the exported ICustomizationInfoDTO. */
    customizationInfo: unknown;
}

/**
 * Extends `IFieldsFormStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive
 * portal detachments (e.g. tab switches). Call `forceDestroy()` when the
 * element is being permanently removed (`ngOnDestroy` / `useEffect`
 * cleanup / `componentWillUnmount`).
 */
export interface IPersistentFieldsFormStandaloneWcElement<R extends VsRepresentation = VsRepresentation>
    extends IFieldsFormStandaloneWcElement<R> {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

/**
 * Strongly-typed interface for `<ui-du-table-editor-standalone-wc-element>`.
 *
 * Renders a single extracted table for inline editing — no PDF/document viewer,
 * no HTTP calls. The consumer supplies document data as JS properties.
 *
 * The editor shows a table only while a table field is selected in the store:
 * select one by pushing a table-field path through `selectAndFocusFieldValueByPath`
 * (use `valueIndex: -1` to target the table itself), or have a sibling element
 * sharing the same `instance-id` select it. Otherwise the element renders empty.
 *
 * Edit-only: there is no `save` command and no save-request events. Persist edits
 * by listening to `fieldValueChanged` / `extractionResultChanged` / `dirty`.
 */
export interface ITableEditorStandaloneWcElement<R extends VsRepresentation = VsRepresentation> extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Required before any data inputs are set. */
    documentId: string | undefined;

    /**
     * Links this element's store to other VS-family elements that carry the same
     * value: they mirror each other's edits and selection. This is the primary way
     * a table becomes visible — a sibling element (e.g. the fields-form
     * element) sharing this id selects a table field and this editor renders it.
     * Must be set as the `instance-id` attribute before the element connects to the
     * DOM — it is read once at construction and is immutable thereafter. Omit for an
     * isolated store (the default).
     */
    instanceId: string | undefined;

    // ── Data inputs (replace the HTTP fetches of the non-standalone variant) ──
    //
    // `taxonomy` + `extractionResult` are EITHER the UiPath SDK contracts OR the IXP
    // (JSON-Schema) representation — supply both in the same representation.

    /**
     * Taxonomy for this document: a UiPath `DocumentTaxonomy`, or an {@link IXPTaxonomy}
     * (the IXP output JSON Schema).
     */
    taxonomy: TaxonomyOf<R>;
    /**
     * Initial extraction results: a UiPath `ExtractionResult`, or an {@link IXPReviewedExtraction}
     * matching an `IXPTaxonomy`. An IXP document's `extractionResultChanged` carries an
     * `IXPReviewedExtraction` with the current `confirmations`.
     */
    extractionResult: ReviewedExtractionOf<R>;
    /**
     * Predicted extraction result — the model output before any human edit, as opposed to
     * `extractionResult`, the result the user reviews and edits. In the same representation
     * as `extractionResult`. Optional; it enables features that compare against
     * the predicted extractions. Set `null` to clear it.
     */
    predictedExtractionResult?: ExtractionOf<R> | null;
    /** Customization configuration. Type: the exported ICustomizationInfoDTO. */
    customizationInfo: unknown;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. @default 'en' */
    language: string;
    /** When true, the table renders in read-only mode. @default false */
    isReadonly: boolean;
    /** Fine-grained UI feature flags. */
    options: IValidationStationOptions;

    // ── Command inputs ────────────────────────────────────────────────────────
    //
    // Assigning a new object reference triggers the action.

    /** Trigger a discard-changes operation. Assign { value: true } to confirm. */
    discardChanges: { value: boolean } | undefined;
    /** Set field values by path. Listen to `setFieldValueByPathResult` for outcomes. */
    setFieldValueByPath: SetFieldValueByPath | undefined;
    /** Select and focus a field value by path. Listen to `selectAndFocusFieldValueByPathResult`. */
    selectAndFocusFieldValueByPath: SelectAndFocusFieldValueByPath | undefined;
    /** Delete a field value by path. Listen to `deleteFieldValueByPathResult` for outcomes. */
    deleteFieldValueByPath: DeleteFieldValueByPath | undefined;

    // ── PDF table-selection round-trip ────────────────────────────────────────

    /** Reflects a host PDF picker's "selection enabled" state into the editor UI. @default false */
    isTableSelectionEnabled: boolean;
    /** Reflects a host PDF picker's "drawing cells" state into the editor UI. @default false */
    isDrawingTableSelectionCells: boolean;
    /**
     * Apply a host-driven PDF table selection result back into the table. Assign a
     * new object reference to trigger. Type: IPDFTableSelectionOutput.
     * Note: area-based references require the document DOM, which a no-viewer host
     * does not provide; token-based selections are unaffected.
     */
    applyTableSelection: unknown;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof ITableEditorStandaloneWcEventMap<R>>(
        type: K,
        listener: (event: CustomEvent<ITableEditorStandaloneWcEventMap<R>[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof ITableEditorStandaloneWcEventMap<R>>(
        type: K,
        listener: (event: CustomEvent<ITableEditorStandaloneWcEventMap<R>[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Extends `ITableEditorStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive
 * portal detachments (e.g. tab switches). Call `forceDestroy()` when the
 * element is being permanently removed (`ngOnDestroy` / `useEffect`
 * cleanup / `componentWillUnmount`).
 */
export interface IPersistentTableEditorStandaloneWcElement<R extends VsRepresentation = VsRepresentation>
    extends ITableEditorStandaloneWcElement<R> {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

/**
 * Strongly-typed interface for `<ui-du-business-rules-panel-standalone-wc-element>`.
 *
 * Renders the evaluated business-rules panel (errors / warnings) — no PDF/document
 * viewer, no HTTP calls. The consumer supplies document data as JS properties.
 *
 * Rules are evaluated on the store once a document has loaded — by this element (via
 * `documentId` + data inputs) or by a sibling element sharing the same `instance-id`.
 * The panel is read-only: it has no `save` command and no save-request events. It
 * surfaces the user's rule interactions via `businessRulesToggle` (expand/collapse)
 * and `businessRuleClick`; a host can react to the latter by driving selection through
 * `selectAndFocusFieldValueByPath`.
 */
export interface IBusinessRulesPanelStandaloneWcElement extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Required before any data inputs are set. */
    documentId: string | undefined;

    /**
     * Links this element's store to other VS-family elements that carry the same
     * value: they mirror each other's edits, selection, and rule evaluation. This is
     * the primary way the panel becomes populated — a sibling element (e.g. the
     * fields-form element) sharing this id loads the document and this panel
     * renders the rules. Must be set as the `instance-id` attribute before the element
     * connects to the DOM — it is read once at construction and is immutable
     * thereafter. Omit for an isolated store (the default).
     */
    instanceId: string | undefined;

    // ── Data inputs (replace the HTTP fetches of the non-standalone variant) ──

    /** Taxonomy for this document. */
    taxonomy: DocumentTaxonomy;
    /** Initial extraction results. */
    extractionResult: ExtractionResult;
    /** Customization configuration. Type: the exported ICustomizationInfoDTO. */
    customizationInfo: unknown;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. @default 'en' */
    language: string;
    /** When true, the component renders in read-only mode. @default false */
    isReadonly: boolean;
    /** Fine-grained UI feature flags. */
    options: IValidationStationOptions;

    // ── Command inputs ────────────────────────────────────────────────────────
    //
    // Assigning a new object reference triggers the action. They operate on the
    // shared store, so a host can drive sibling elements through this panel.

    /** Trigger a discard-changes operation. Assign { value: true } to confirm. */
    discardChanges: { value: boolean } | undefined;
    /** Set field values by path. Listen to `setFieldValueByPathResult` for outcomes. */
    setFieldValueByPath: SetFieldValueByPath | undefined;
    /** Select and focus a field value by path. Listen to `selectAndFocusFieldValueByPathResult`. */
    selectAndFocusFieldValueByPath: SelectAndFocusFieldValueByPath | undefined;
    /** Delete a field value by path. Listen to `deleteFieldValueByPathResult` for outcomes. */
    deleteFieldValueByPath: DeleteFieldValueByPath | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IBusinessRulesPanelStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IBusinessRulesPanelStandaloneWcEventMap[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IBusinessRulesPanelStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IBusinessRulesPanelStandaloneWcEventMap[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Extends `IBusinessRulesPanelStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive
 * portal detachments (e.g. tab switches). Call `forceDestroy()` when the
 * element is being permanently removed (`ngOnDestroy` / `useEffect`
 * cleanup / `componentWillUnmount`).
 */
export interface IPersistentBusinessRulesPanelStandaloneWcElement extends IBusinessRulesPanelStandaloneWcElement {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

/**
 * Strongly-typed interface for `<ui-du-document-viewer-standalone-wc-element>`.
 *
 * A viewer-only standalone variant: it renders the document/text viewer with no
 * fields form and no save flow. The view mode (text / document / both-with-toggle)
 * is driven by which content inputs are supplied:
 *  - `text` only → text view;
 *  - `document` (+ `dom`) only → document/canvas view;
 *  - both → toggle between the two.
 *
 * Like the other standalone variants it makes no HTTP calls — the consumer
 * supplies document data as JS properties.
 *
 * Does not extend the common VS element base in the same way as the fields-form
 * variants: it carries no save/discard/field-mutation commands, only the
 * configuration inputs, content inputs, optional VS data, and the
 * `selectAndFocusFieldValueByPath` command.
 */
export interface IDocumentViewerStandaloneWcElement<R extends VsRepresentation = VsRepresentation> extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Required before any data inputs are set. */
    documentId: string | undefined;

    /**
     * Links this element's store to other VS-family standalone elements (e.g. a
     * fields-form element): elements that carry the same value mirror
     * each other's selection and highlights. Must be set as the `instance-id`
     * attribute before the element connects to the DOM — it is read once at
     * construction and is immutable thereafter. Omit for an isolated store
     * (the default).
     */
    instanceId: string | undefined;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. @default 'en' */
    language: string;
    /** When true, the component renders in read-only mode. @default false */
    isReadonly: boolean;
    /**
     * Fine-grained viewer configuration (floating-control visibility, default
     * interaction mode, auto-rotation, selection). Set as a JS property (not an
     * HTML attribute) for this complex object value.
     */
    options: DocumentViewerOptions | undefined;

    // ── Content inputs (drive the view mode) ──────────────────────────────────

    /** Plain text content of the document. Supply to enable the text view. */
    text: string | undefined;
    /** Original document as a base64 data URL. Supply to enable the document/canvas view. */
    document: string | undefined;
    /** Document object model (digitized document). */
    dom: DocumentEntity;

    // ── Optional VS data (enables field-aware highlighting & anchors) ─────────
    // Optional at the type level (the component accepts them as undefined); supply
    // them to enable field-aware highlighting/anchors.
    //
    // `taxonomy` + `extractionResult` are EITHER the UiPath SDK contracts OR the IXP
    // (JSON-Schema) representation — supply both in the same representation.

    /**
     * Taxonomy for this document: a UiPath `DocumentTaxonomy`, or an {@link IXPTaxonomy}
     * (the IXP output JSON Schema).
     */
    taxonomy?: TaxonomyOf<R>;
    /**
     * Extraction results to highlight: a UiPath `ExtractionResult`, or an {@link IXPReviewedExtraction}
     * matching an `IXPTaxonomy`. Its optional `confirmations` mark the confirmed values, which
     * `DistinguishUnconfirmedValues` sets apart; a bare `IXPExtraction` has nothing confirmed.
     */
    extractionResult?: ReviewedExtractionOf<R>;
    /** Customization configuration. Type: the exported ICustomizationInfoDTO. */
    customizationInfo?: unknown;

    // ── Command inputs ────────────────────────────────────────────────────────
    //
    // Assigning a new object reference triggers the action.

    /**
     * Select the field by path; if the value has a document reference, focus it
     * in the viewer. Listen to `selectAndFocusFieldValueByPathResult` for the
     * outcome.
     */
    selectAndFocusFieldValueByPath: SelectAndFocusFieldValueByPath | undefined;
    /**
     * Navigate the document to a page. Assign a new `GoToPage` reference to
     * trigger. Listen to `goToPageResult` for the outcome and
     * `currentPageChange` / `pageCountChange` for navigation state.
     *
     * Note: when the provided extraction result contains a document type value
     * reference, that reference is highlighted and scrolled into view by default
     * on first load, overriding any `goToPage` supplied at that time. Commands
     * assigned afterwards take effect normally.
     */
    goToPage: GoToPage | undefined;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IDocumentViewerStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IDocumentViewerStandaloneWcEventMap[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IDocumentViewerStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IDocumentViewerStandaloneWcEventMap[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Extends `IDocumentViewerStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive
 * portal detachments (e.g. tab switches). Call `forceDestroy()` when the
 * element is being permanently removed (`ngOnDestroy` / `useEffect`
 * cleanup / `componentWillUnmount`).
 */
export interface IPersistentDocumentViewerStandaloneWcElement<R extends VsRepresentation = VsRepresentation>
    extends IDocumentViewerStandaloneWcElement<R> {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

/**
 * Strongly-typed interface for `<ui-du-document-type-field-standalone-wc-element>`.
 *
 * A doc-type-selector-only standalone variant: it renders the compact
 * document-type dropdown. No fields form, no document viewer, no save flow.
 * Like the other standalone variants it makes no HTTP calls — the consumer
 * supplies document data as JS properties.
 *
 * Emits `documentTypeChanged` when the user picks a type and `panelOpenChange`
 * when the dropdown opens or closes. Shares an `instance-id` with sibling
 * elements to mirror the document-type selection via the shared store.
 */
export interface IDocumentTypeFieldStandaloneWcElement extends HTMLElement {
    // ── Setup inputs ──────────────────────────────────────────────────────────

    /** Document identifier. Required before any data inputs are set. */
    documentId: string | undefined;

    /**
     * Links this element's store to other VS-family standalone elements (e.g. a
     * fields-form element): elements that carry the same value mirror
     * each other's document-type selection. Must be set as the `instance-id`
     * attribute before the element connects to the DOM — it is read once at
     * construction and is immutable thereafter. Omit for an isolated store
     * (the default).
     */
    instanceId: string | undefined;

    /** Taxonomy for this document. */
    taxonomy: DocumentTaxonomy;
    /** Initial extraction results. */
    extractionResult: ExtractionResult;
    /** Customization configuration. Type: the exported ICustomizationInfoDTO. */
    customizationInfo: unknown;

    // ── Configuration inputs ──────────────────────────────────────────────────

    /** Visual theme applied to the component. @default 'light' */
    theme: WcTheme;
    /** BCP-47 language code for the UI. @default 'en' */
    language: string;
    /** When true, the component renders in read-only mode. @default false */
    isReadonly: boolean;
    /** Fine-grained UI feature flags. */
    options: IValidationStationOptions;

    // ── Typed event listeners ─────────────────────────────────────────────────

    addEventListener<K extends keyof IDocumentTypeFieldStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IDocumentTypeFieldStandaloneWcEventMap[K]>) => void,
        options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
    ): void;

    removeEventListener<K extends keyof IDocumentTypeFieldStandaloneWcEventMap>(
        type: K,
        listener: (event: CustomEvent<IDocumentTypeFieldStandaloneWcEventMap[K]>) => void,
        options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
    ): void;
}

/**
 * Extends `IDocumentTypeFieldStandaloneWcElement` with an explicit teardown method.
 *
 * The persistent element suppresses `disconnectedCallback()` to survive
 * portal detachments (e.g. tab switches). Call `forceDestroy()` when the
 * element is being permanently removed (`ngOnDestroy` / `useEffect`
 * cleanup / `componentWillUnmount`).
 */
export interface IPersistentDocumentTypeFieldStandaloneWcElement extends IDocumentTypeFieldStandaloneWcElement {
    /**
     * Explicitly tears down the inner Angular component.
     * Must be called when the element is being permanently removed.
     */
    forceDestroy(): void;
}

// ─── Shared JSX props ─────────────────────────────────────────────────────────

/**
 * Common HTML attributes accepted by every VS-family element in React JSX,
 * plus arbitrary `data-*` / `aria-*` attributes. Shared by the JSX prop
 * interfaces of each standalone element so they only declare their own
 * configuration/command inputs.
 */
export interface IVsWcCommonHtmlJsxProps {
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

/**
 * JSX props shared by the standalone validation-station element variants
 * (full VS element + fields-form element). Covers configuration
 * inputs, command inputs, and common HTML attributes.
 */
export interface IVsWcSharedJsxProps extends IVsWcCommonHtmlJsxProps {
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
    // ── Complex configuration + command inputs ────────────────────────────────
    options?: IValidationStationOptions;
    save?: { validate: boolean };
    discardChanges?: { value: boolean };
    setFieldValueByPath?: SetFieldValueByPath;
    selectAndFocusFieldValueByPath?: SelectAndFocusFieldValueByPath;
    deleteFieldValueByPath?: DeleteFieldValueByPath;
}

/**
 * Props for `<ui-du-validation-station-standalone-wc-element>` in React JSX.
 *
 * React 18 — complex object inputs (`taxonomy`, `extractionResult`, `dom`,
 * `customizationInfo`, and all command payloads) must be set via a `ref`
 * as JS properties; React 18 serialises JSX props to HTML attributes and
 * Angular Elements cannot deserialise object JSON.
 *
 * React 19 — supports passing complex object props directly as JSX
 * attributes. Refs become unnecessary for static data.
 */
export interface IValidationStationStandaloneWcJsxProps extends IVsWcSharedJsxProps {
    documentId?: string;
    text?: string;
    original?: string;
    taxonomy?: DocumentTaxonomy | IXPTaxonomy;
    extractionResult?: ExtractionResult | IXPReviewedExtraction;
    predictedExtractionResult?: ExtractionResult | IXPExtraction | null;
    dom?: DocumentEntity;
    customizationInfo?: unknown;
}

/** Props for `<ui-du-validation-station-standalone-wc-persistent-element>` in React JSX. */
export type IPersistentValidationStationStandaloneWcJsxProps = IValidationStationStandaloneWcJsxProps;

/**
 * Props for `<ui-du-fields-form-standalone-wc-element>` in React JSX.
 *
 * Same React 18 / 19 caveats as `IValidationStationStandaloneWcJsxProps`:
 * under React 18, complex object inputs (`taxonomy`, `extractionResult`,
 * `customizationInfo`, and all command payloads) must be set via a `ref`
 * as JS properties; React 19 supports passing them directly as JSX props.
 *
 * Omits the document-viewer inputs (`dom`, `text`, `original`) — the compact
 * form renders fields only.
 */
export interface IFieldsFormStandaloneWcJsxProps extends IVsWcSharedJsxProps {
    documentId?: string;
    /** Link id — set as the `instance-id` attribute before connect. See {@link IFieldsFormStandaloneWcElement.instanceId}. */
    'instance-id'?: string;
    taxonomy?: DocumentTaxonomy | IXPTaxonomy;
    extractionResult?: ExtractionResult | IXPReviewedExtraction;
    predictedExtractionResult?: ExtractionResult | IXPExtraction | null;
    customizationInfo?: unknown;
}

/** Props for `<ui-du-fields-form-standalone-wc-persistent-element>` in React JSX. */
export type IPersistentFieldsFormStandaloneWcJsxProps = IFieldsFormStandaloneWcJsxProps;

/**
 * Props for `<ui-du-table-editor-standalone-wc-element>` in React JSX.
 *
 * Same React 18 / 19 caveats as `IValidationStationStandaloneWcJsxProps`:
 * under React 18, complex object inputs (`taxonomy`, `extractionResult`,
 * `customizationInfo`, `applyTableSelection`, and all command payloads) must be
 * set via a `ref` as JS properties; React 19 supports passing them directly as
 * JSX props.
 *
 * Edit-only: omits the `save` / `enableSaveAsDraft` props of the validation-station
 * elements. Adds the PDF table-selection round-trip props.
 */
export interface ITableEditorStandaloneWcJsxProps extends IVsWcCommonHtmlJsxProps {
    // ── Scalar configuration inputs ───────────────────────────────────────────
    theme?: WcTheme;
    language?: string;
    /** JS property form. */
    isReadonly?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-readonly'?: boolean;
    /** JS property form. */
    isTableSelectionEnabled?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-table-selection-enabled'?: boolean;
    /** JS property form. */
    isDrawingTableSelectionCells?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-drawing-table-selection-cells'?: boolean;
    // ── Complex configuration + command inputs ────────────────────────────────
    options?: IValidationStationOptions;
    discardChanges?: { value: boolean };
    setFieldValueByPath?: SetFieldValueByPath;
    selectAndFocusFieldValueByPath?: SelectAndFocusFieldValueByPath;
    deleteFieldValueByPath?: DeleteFieldValueByPath;
    /** Apply a host-driven PDF table selection result. Type: IPDFTableSelectionOutput. */
    applyTableSelection?: unknown;
    // ── Setup + data inputs ───────────────────────────────────────────────────
    documentId?: string;
    /** Link id — set as the `instance-id` attribute before connect. See {@link ITableEditorStandaloneWcElement.instanceId}. */
    'instance-id'?: string;
    taxonomy?: DocumentTaxonomy | IXPTaxonomy;
    extractionResult?: ExtractionResult | IXPReviewedExtraction;
    predictedExtractionResult?: ExtractionResult | IXPExtraction | null;
    customizationInfo?: unknown;
}

/** Props for `<ui-du-table-editor-standalone-wc-persistent-element>` in React JSX. */
export type IPersistentTableEditorStandaloneWcJsxProps = ITableEditorStandaloneWcJsxProps;

/**
 * Props for `<ui-du-business-rules-panel-standalone-wc-element>` in React JSX.
 *
 * Same React 18 / 19 caveats as `IValidationStationStandaloneWcJsxProps`:
 * under React 18, complex object inputs (`taxonomy`, `extractionResult`,
 * `customizationInfo`, and all command payloads) must be set via a `ref` as JS
 * properties; React 19 supports passing them directly as JSX props.
 *
 * Read-only panel: omits the `save` / `enableSaveAsDraft` props of the
 * validation-station elements.
 */
export interface IBusinessRulesPanelStandaloneWcJsxProps extends IVsWcCommonHtmlJsxProps {
    // ── Scalar configuration inputs ───────────────────────────────────────────
    theme?: WcTheme;
    language?: string;
    /** JS property form. */
    isReadonly?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-readonly'?: boolean;
    // ── Complex configuration + command inputs ────────────────────────────────
    options?: IValidationStationOptions;
    discardChanges?: { value: boolean };
    setFieldValueByPath?: SetFieldValueByPath;
    selectAndFocusFieldValueByPath?: SelectAndFocusFieldValueByPath;
    deleteFieldValueByPath?: DeleteFieldValueByPath;
    // ── Setup + data inputs ───────────────────────────────────────────────────
    documentId?: string;
    /** Link id — set as the `instance-id` attribute before connect. See {@link IBusinessRulesPanelStandaloneWcElement.instanceId}. */
    'instance-id'?: string;
    taxonomy?: DocumentTaxonomy;
    extractionResult?: ExtractionResult;
    customizationInfo?: unknown;
}

/** Props for `<ui-du-business-rules-panel-standalone-wc-persistent-element>` in React JSX. */
export type IPersistentBusinessRulesPanelStandaloneWcJsxProps = IBusinessRulesPanelStandaloneWcJsxProps;

/**
 * Props for `<ui-du-document-viewer-standalone-wc-element>` in React JSX.
 *
 * Same React 18 / 19 caveats as `IValidationStationStandaloneWcJsxProps`:
 * under React 18, complex object inputs (`dom`, `taxonomy`, `extractionResult`,
 * `customizationInfo`, and the `selectAndFocusFieldValueByPath` command) must be
 * set via a `ref` as JS properties; React 19 supports passing them directly as
 * JSX props.
 *
 * A viewer-only element: it omits the save/discard/field-mutation commands and
 * exposes content inputs (`text` / `document` / `dom`) that drive the view mode.
 */
export interface IDocumentViewerStandaloneWcJsxProps {
    // ── Scalar configuration inputs ───────────────────────────────────────────
    theme?: WcTheme;
    language?: string;
    /** JS property form. */
    isReadonly?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-readonly'?: boolean;
    options?: DocumentViewerOptions;
    // ── Setup + content inputs ────────────────────────────────────────────────
    documentId?: string;
    /** Link id — set as the `instance-id` attribute before connect. See {@link IDocumentViewerStandaloneWcElement.instanceId}. */
    'instance-id'?: string;
    text?: string;
    document?: string;
    dom?: DocumentEntity;
    taxonomy?: DocumentTaxonomy | IXPTaxonomy;
    extractionResult?: ExtractionResult | IXPReviewedExtraction;
    customizationInfo?: unknown;
    // ── Command inputs ────────────────────────────────────────────────────────
    selectAndFocusFieldValueByPath?: SelectAndFocusFieldValueByPath;
    goToPage?: GoToPage;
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

/**
 * Props for `<ui-du-document-viewer-standalone-wc-persistent-element>` in React JSX.
 */
export type IPersistentDocumentViewerStandaloneWcJsxProps = IDocumentViewerStandaloneWcJsxProps;

/**
 * Props for `<ui-du-document-type-field-standalone-wc-element>` in React JSX.
 *
 * Same React 18 / 19 caveats as `IValidationStationStandaloneWcJsxProps`:
 * under React 18, complex object inputs (`taxonomy`, `extractionResult`,
 * `customizationInfo`) must be set via a `ref` as JS properties; React 19
 * supports passing them directly as JSX props.
 *
 * A doc-type-selector-only element: it omits all save/discard/field-mutation
 * commands and viewer inputs.
 */
export interface IDocumentTypeFieldStandaloneWcJsxProps extends IVsWcCommonHtmlJsxProps {
    // ── Scalar configuration inputs ───────────────────────────────────────────
    theme?: WcTheme;
    language?: string;
    /** JS property form. */
    isReadonly?: boolean;
    /** Attribute form (kebab-case). Coerced via Angular's `booleanAttribute` transform. */
    'is-readonly'?: boolean;
    // ── Setup + data inputs ───────────────────────────────────────────────────
    documentId?: string;
    /** Link id — set as the `instance-id` attribute before connect. See {@link IDocumentTypeFieldStandaloneWcElement.instanceId}. */
    'instance-id'?: string;
    taxonomy?: DocumentTaxonomy;
    extractionResult?: ExtractionResult;
    customizationInfo?: unknown;
    options?: IValidationStationOptions;
}

/** Props for `<ui-du-document-type-field-standalone-wc-persistent-element>` in React JSX. */
export type IPersistentDocumentTypeFieldStandaloneWcJsxProps = IDocumentTypeFieldStandaloneWcJsxProps;

// ─── Global type augmentations ────────────────────────────────────────────────

declare global {
    interface HTMLElementTagNameMap {
        'ui-du-validation-station-standalone-wc-element': IValidationStationStandaloneWcElement;
        'ui-du-validation-station-standalone-wc-persistent-element': IPersistentValidationStationStandaloneWcElement;
        'ui-du-fields-form-standalone-wc-element': IFieldsFormStandaloneWcElement;
        'ui-du-fields-form-standalone-wc-persistent-element': IPersistentFieldsFormStandaloneWcElement;
        'ui-du-table-editor-standalone-wc-element': ITableEditorStandaloneWcElement;
        'ui-du-table-editor-standalone-wc-persistent-element': IPersistentTableEditorStandaloneWcElement;
        'ui-du-business-rules-panel-standalone-wc-element': IBusinessRulesPanelStandaloneWcElement;
        'ui-du-business-rules-panel-standalone-wc-persistent-element': IPersistentBusinessRulesPanelStandaloneWcElement;
        'ui-du-document-viewer-standalone-wc-element': IDocumentViewerStandaloneWcElement;
        'ui-du-document-viewer-standalone-wc-persistent-element': IPersistentDocumentViewerStandaloneWcElement;
        'ui-du-document-type-field-standalone-wc-element': IDocumentTypeFieldStandaloneWcElement;
        'ui-du-document-type-field-standalone-wc-persistent-element': IPersistentDocumentTypeFieldStandaloneWcElement;
    }

    namespace React {
        namespace JSX {
            interface IntrinsicElements {
                'ui-du-validation-station-standalone-wc-element': IValidationStationStandaloneWcJsxProps;
                'ui-du-validation-station-standalone-wc-persistent-element': IPersistentValidationStationStandaloneWcJsxProps;
                'ui-du-fields-form-standalone-wc-element': IFieldsFormStandaloneWcJsxProps;
                'ui-du-fields-form-standalone-wc-persistent-element': IPersistentFieldsFormStandaloneWcJsxProps;
                'ui-du-table-editor-standalone-wc-element': ITableEditorStandaloneWcJsxProps;
                'ui-du-table-editor-standalone-wc-persistent-element': IPersistentTableEditorStandaloneWcJsxProps;
                'ui-du-business-rules-panel-standalone-wc-element': IBusinessRulesPanelStandaloneWcJsxProps;
                'ui-du-business-rules-panel-standalone-wc-persistent-element': IPersistentBusinessRulesPanelStandaloneWcJsxProps;
                'ui-du-document-viewer-standalone-wc-element': IDocumentViewerStandaloneWcJsxProps;
                'ui-du-document-viewer-standalone-wc-persistent-element': IPersistentDocumentViewerStandaloneWcJsxProps;
                'ui-du-document-type-field-standalone-wc-element': IDocumentTypeFieldStandaloneWcJsxProps;
                'ui-du-document-type-field-standalone-wc-persistent-element': IPersistentDocumentTypeFieldStandaloneWcJsxProps;
            }
        }
    }
}
