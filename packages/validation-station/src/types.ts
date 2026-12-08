import type {
  DeleteFieldValueByPath,
  DeleteFieldValueByPathResult,
  DocumentViewerOptions,
  EvaluatedBusinessRulesForFieldValueDto,
  FieldFilterOptions,
  ICustomizationInfoDTO,
  IFeatureCustomization,
  IFieldValueDetailsDto,
  ISaveResult,
  IValidationStationOptions,
  IVsIndicatorOverlayContext,
  IVsSaveExceptionReportRequest,
  IVsSaveValidatedDataAsDraftRequest,
  IVsSaveValidatedDataRequest,
  IVsTaxonomyFieldFocusRequestMessage,
  IVsWcMessage,
  IXPExtraction,
  IXPReviewedExtraction,
  IXPTaxonomy,
  SelectAndFocusFieldValueByPath,
  SelectAndFocusFieldValueByPathResult,
  SetFieldValueByPath,
  SetFieldValueByPathResult,
  ValidationStationIntendedUse,
  WcTheme,
} from "@uipath/du-validation-station-wc";
import type { DuFramework } from "@uipath/uipath-typescript/document-understanding";
import type { SaveValidatedDataResult } from "./saveValidatedDataUtil.js";
import type { ValidationStationArtifactsSource } from "./useResolvedArtifacts.js";

export type {
  DeleteFieldValueByPath,
  // Payloads of the state/command-result callbacks, so handlers declared
  // outside JSX can name their parameter.
  DeleteFieldValueByPathResult,
  // The `options` members, for hosts building the object outside JSX.
  DocumentViewerOptions,
  EvaluatedBusinessRulesForFieldValueDto,
  FieldFilterOptions,
  // Opt-in typing for `customizationInfo`, which the elements take as `unknown`.
  ICustomizationInfoDTO,
  IFeatureCustomization,
  IFieldValueDetailsDto,
  ISaveResult,
  IValidationStationOptions,
  // Payload of `onWcMessage`.
  IVsIndicatorOverlayContext,
  // Payloads of the save callbacks, for handlers declared outside JSX.
  IVsSaveExceptionReportRequest,
  IVsSaveValidatedDataAsDraftRequest,
  IVsSaveValidatedDataRequest,
  // `onWcMessage` members: the `taxonomy-field-focus-request` message.
  IVsTaxonomyFieldFocusRequestMessage,
  IVsWcMessage,
  // The IXP representation `ValidationStation` also takes. An
  // `IXPReviewedExtraction` is an `IXPExtraction` plus the reviewer's
  // `confirmations` — what an IXP draft and `onExtractionResultChanged` carry.
  IXPExtraction,
  IXPReviewedExtraction,
  IXPTaxonomy,
  SaveValidatedDataResult,
  SelectAndFocusFieldValueByPath,
  SelectAndFocusFieldValueByPathResult,
  SetFieldValueByPath,
  SetFieldValueByPathResult,
  // The values of `options.intendedUse`.
  ValidationStationIntendedUse,
};

/**
 * Theme id every DU element accepts. `future-light` and `future-dark` are the
 * Apollo Modern themes. The web component's own `WcTheme`.
 */
export type DuTheme = WcTheme;

export enum TelemetryEvent {
  Load = "ValidationStation.Load",
  /**
   * One event per submit. Its status is the persistence outcome where the
   * widget did the write-back, and the attempt where the host owns it.
   */
  Submit = "ValidationStation.Submit",
  ExceptionRequest = "ValidationStation.ExceptionRequest",
}

export enum TelemetryStatus {
  Success = "ValidationStation.Success",
  Error = "ValidationStation.Error",
}

export enum ValidationStationLanguage {
  German = "de",
  English = "en",
  Spanish = "es",
  SpanishMexico = "es-MX",
  French = "fr",
  Japanese = "ja",
  Korean = "ko",
  Portuguese = "pt",
  PortugueseBrazil = "pt-BR",
  Romanian = "ro",
  Russian = "ru",
  Turkish = "tr",
  ChineseSimplified = "zh-CN",
  ChineseTraditional = "zh-TW",
}

/**
 * The inputs every DU element takes, whichever one you render — as opposed to
 * the data, commands and outputs that differ between them.
 */
export interface DuCommonProps {
  theme?: DuTheme;
  language?: ValidationStationLanguage;
  /** Render the document without editing affordances. */
  isReadonly?: boolean;
  /**
   * Render the persistent element variant, which survives portal/DOM
   * detachment (e.g. tab switches) and is torn down via `forceDestroy()` when
   * the React component unmounts. Defaults to `false`.
   */
  persistent?: boolean;
}

/**
 * Everything the Validation Station elements need to render one document:
 * the taxonomy, the extraction result to edit, the digitised document model,
 * and the document itself — plus, optionally, the model's prediction.
 *
 * Storage-agnostic — `fetchDuDocumentArtifacts` produces one of these from an
 * Orchestrator storage bucket, but a host holding the same pieces anywhere
 * else can build one by hand and pass it as the `artifacts` prop.
 */
export interface DuDocumentArtifacts {
  taxonomy: DuFramework.DocumentTaxonomy;
  extractionResult: DuFramework.ExtractionResult;
  /**
   * The model's prediction — the extraction output nobody edited — as opposed
   * to `extractionResult`, the result the user reviews. By itself it changes
   * nothing visible; the `EnablePredictionDiff` customization flag (compact
   * mode) compares against it.
   *
   * Self-fetching fills it from `AutomaticExtractionResultsPath`. Optional, so a
   * hand-built object without one stays valid.
   */
  predictedExtractionResult?: DuFramework.ExtractionResult | null;
  dom: DuFramework.DocumentEntity;
  text: string | undefined;
  customizationInfo: unknown;
  original: string | undefined;
  /**
   * The original's file name, such as `invoice.pdf`. "Download document" saves
   * the copy under it; unset, the copy is `document.<ext>`. Self-fetching fills
   * it from the task's `OriginalDocumentFileName`.
   */
  originalFileName?: string;
}

/**
 * {@link DuDocumentArtifacts} with the taxonomy and the extraction result in
 * the IXP (JSON Schema) representation. `ValidationStation`, `FieldsForm`,
 * `TableEditor` and `DocumentViewer` take it; `BusinessRulesPanel` and
 * `DocumentTypeField` take the Document Understanding representation only.
 *
 * `fetchProcessedDocumentArtifacts` produces one of these from a Flow
 * `ProcessedDocument`.
 */
export interface IxpDocumentArtifacts extends Omit<
  DuDocumentArtifacts,
  "taxonomy" | "extractionResult" | "predictedExtractionResult"
> {
  taxonomy: IXPTaxonomy;
  /**
   * The result to review. Its optional `confirmations` (JSON Pointers into
   * `attribution`) open those values confirmed; a bare `IXPExtraction` opens
   * with nothing confirmed.
   */
  extractionResult: IXPReviewedExtraction;
  /**
   * The model's prediction, in the IXP representation like `extractionResult`
   * — never with `confirmations`. Drives `EnablePredictionDiff`, as on
   * {@link DuDocumentArtifacts}. Pre-fetched only: a Flow `ProcessedDocument`
   * carries no prediction, so self-fetching leaves it unset.
   */
  predictedExtractionResult?: IXPExtraction | null;
}

/**
 * The artifacts `ValidationStation`, `FieldsForm`, `TableEditor`
 * and `DocumentViewer` take: either representation.
 */
export type ValidationStationArtifacts =
  | DuDocumentArtifacts
  | IxpDocumentArtifacts;

/**
 * The save flows every save-capable widget reports — `ValidationStation` and
 * `FieldsForm`. Both implement them identically, so a host swapping one
 * for the other keeps its handlers.
 */
export interface DuSaveCallbacks {
  /**
   * The user submitted (`save={{ validate: true }}`). Always fires, and always
   * carries the request the web component produced.
   *
   * `result` is present only when the widget persisted the data itself, i.e.
   * when it has `sdk` + `data` naming a folder, or `sdk` + `processedDocument`.
   * Otherwise the write-back is yours — the exported `submitValidatedData`
   * (bucket-backed document) and `submitProcessedDocument` (Flow document) do
   * what the widget would have done.
   *
   * For a `processedDocument`, `result.processedDocument` is the validated
   * document — the payload with its `result` replaced by
   * `request.validatedData`: complete the task with it, verbatim, whatever
   * `result.success` says.
   */
  onSubmit?: (
    request: IVsSaveValidatedDataRequest,
    result?: SaveValidatedDataResult,
  ) => void;
  /**
   * The user saved a draft (`save={{ validate: false }}`). Same contract as
   * {@link DuSaveCallbacks.onSubmit}; the host-side equivalents are
   * `saveValidatedDataAsDraft` and `saveProcessedDocumentAsDraft`.
   */
  onSaveAsDraft?: (
    request: IVsSaveValidatedDataAsDraftRequest,
    result?: SaveValidatedDataResult,
  ) => void;
  /**
   * The user reported the document as an exception. The reason lives at
   * `request.exceptionReport.Reason`.
   *
   * Given `sdk` + `processedDocument`, the widget records the rejection and
   * passes the outcome as `result` (host-side: `reportProcessedDocumentException`).
   * Otherwise there is no `result` and the host owns it, typically via
   * `OrchestratorDuModule.submitExceptionReport(...)`.
   */
  onReportException?: (
    request: IVsSaveExceptionReportRequest,
    result?: SaveValidatedDataResult,
  ) => void;
}

/**
 * Callbacks for the edit/state events reported by the four widgets that share
 * the Validation Station's extraction store: the full `ValidationStation`, the
 * fields form, the table editor and the business-rules panel. One store
 * means one set of events — an edit or selection driven through any of them
 * reaches the others — so a host swapping one for another keeps its handlers.
 *
 * `DocumentViewer` (`loaded`, `selectAndFocusFieldValueByPathResult`) and
 * `DocumentTypeField` (`loaded`, `documentTypeChanged`) overlap on a few of
 * these and declare them on their own props instead.
 *
 * Mirrors the web component's `IVsWcCommonStateEventMap`.
 */
export interface VsStateEventProps {
  /**
   * The element finished loading. The path-addressed command props need the
   * taxonomy and extraction result this signals, so gate them on it.
   */
  onLoaded?: (loaded: boolean) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onDocumentTypeChanged?: (documentTypeId: string) => void;
  /**
   * Every change to the extraction result, i.e. the host's window onto the
   * user's edits.
   *
   * Requires `options={{ emitDtoStateChanges: true }}`; the element defaults
   * the flag to `false`.
   */
  onExtractionResultChanged?: (result: DuFramework.ExtractionResult) => void;
  onFieldValueSelected?: (details: IFieldValueDetailsDto) => void;
  onFieldValueChanged?: (details: IFieldValueDetailsDto) => void;
  /** Field validation errors and business rules, re-evaluated. */
  onBusinessRulesEvaluated?: (
    rules: EvaluatedBusinessRulesForFieldValueDto[],
  ) => void;
  /** Outcome of the `setFieldValueByPath` command. */
  onSetFieldValueByPathResult?: (result: SetFieldValueByPathResult) => void;
  /** Outcome of the `selectAndFocusFieldValueByPath` command. */
  onSelectAndFocusFieldValueByPathResult?: (
    result: SelectAndFocusFieldValueByPathResult,
  ) => void;
  /** Outcome of the `deleteFieldValueByPath` command. */
  onDeleteFieldValueByPathResult?: (
    result: DeleteFieldValueByPathResult,
  ) => void;
  /**
   * The element's message bus (`ui-du-vs-wc-message`): typed messages,
   * discriminated on `type`, so switch on it and ignore types you don't know:
   *
   * - `indicator-overlay-show` / `indicator-overlay-hide` — the value-indicator
   *   overlay, for a host rendering its own popover (hide the built-in one with
   *   `::part(indicator-overlay) { display: none }`).
   * - `taxonomy-field-focus-request` — an annotator clicked *Edit instructions*
   *   on a field's warning; open the last of `fieldIds` (the path from the
   *   top-level field down) of `documentTypeId` in your taxonomy editor. Sent
   *   only with `options.intendedUse: 'document-annotation'`.
   *
   * `instanceId` tells elements apart when several report to one handler.
   */
  onWcMessage?: (message: IVsWcMessage) => void;
}

/**
 * Reported by the two widgets that have a `save` command: `ValidationStation`
 * and `FieldsForm`. Composed alongside {@link VsStateEventProps} rather
 * than extending it, so the table editor and business-rules panel can take the
 * state events on their own.
 *
 * Together the two make up the web component's `IVsWcCommonEventMap`.
 */
export interface VsSaveResultEventProps {
  /** Outcome of a `save` command. */
  onSaveResult?: (result: ISaveResult) => void;
}

/**
 * {@link VsStateEventProps} for the widgets that take a document in either
 * representation — `ValidationStation`, `FieldsForm` and
 * `TableEditor` — whose extraction result arrives in the representation
 * the document was supplied in. `BusinessRulesPanel` takes Document
 * Understanding documents only, so it keeps the narrower
 * {@link VsStateEventProps}.
 */
export interface VsAnyRepresentationStateEventProps extends VsStateEventProps {
  /**
   * Every change to the extraction result, in the representation the document
   * was supplied in: an `ExtractionResult` for a Document Understanding
   * document, an {@link IXPReviewedExtraction} (with the current
   * `confirmations`) for an IXP one. Feed it back as `extractionResult` to
   * reopen with those confirmations.
   *
   * Requires `options={{ emitDtoStateChanges: true }}`; the element defaults
   * the flag to `false`.
   */
  onExtractionResultChanged?: (
    result: DuFramework.ExtractionResult | IXPReviewedExtraction,
  ) => void;
}

/**
 * The output surface unique to the full `ValidationStation` element: overall
 * validity plus the document-viewer panel layout. Mirrors the web component's
 * `IVsWcSharedEventMap`.
 */
export interface ValidationStationEventProps
  extends VsAnyRepresentationStateEventProps, VsSaveResultEventProps {
  /**
   * Validity changed. `true` when no critical (Must) business rule is broken and
   * no field value fails validation — the element weighs both, and counts every
   * validation error as Must.
   */
  onIsValidChange?: (isValid: boolean) => void;
  /** The fields panel was resized. Detail is the width in pixels. */
  onFieldsPanelWidthChanged?: (width: number) => void;
  /** The fields panel moved to the other side of the document viewer. */
  onFieldsPanelSideChanged?: (side: "left" | "right") => void;
}

/**
 * Props for the monolithic `ValidationStation`.
 *
 * The document data comes from a {@link ValidationStationArtifactsSource}:
 * pre-fetched `artifacts` handed in directly, `sdk` + `data` for the widget to
 * fetch from the bucket paths on `ContentValidationData`, or `sdk` +
 * `processedDocument` for it to fetch a Flow document through its run.
 */
export interface ValidationStationProps
  extends
    ValidationStationArtifactsSource,
    DuCommonProps,
    DuSaveCallbacks,
    ValidationStationEventProps {
  options?: IValidationStationOptions;
  save?: { validate: boolean };
  discardChanges?: { value: boolean };
  setFieldValueByPath?: SetFieldValueByPath;
  selectAndFocusFieldValueByPath?: SelectAndFocusFieldValueByPath;
  deleteFieldValueByPath?: DeleteFieldValueByPath;
}
