import type {
  DocumentViewerFloatingButtonsOptions,
  DocumentViewerOptions,
  IClassificationDocumentBoundsDTO,
  IClassificationResultDTO,
  IClassificationStationOptions,
  IClassifierResultDTO,
  ICsDiscardChangesCommand,
  ICsSaveClassificationAsDraftRequest,
  ICsSaveClassificationRequest,
  ICsSaveCommand,
  ICsSaveExceptionReportRequest,
  ICsSaveResult,
  ICustomizationInfoDTO,
  IFeatureCustomization,
  InteractionType,
  IReportAsExceptionDTO,
  SplitClassification,
  SplitClassifications,
  WcTheme,
} from "@uipath/du-classification-station-wc";
import type { CsContentValidationData } from "@uipath/du-utils";
import type { UiPath } from "@uipath/uipath-typescript/core";
import type { DuFramework } from "@uipath/uipath-typescript/document-understanding";
import type { CSSProperties } from "react";
import type { SaveClassificationResult } from "./saveClassificationUtil.js";

/**
 * The Classification Station save request, in the Document Understanding
 * representation — the only one this package reads and writes.
 */
export type CsSaveClassificationRequest = ICsSaveClassificationRequest<"du">;

/** The draft counterpart of {@link CsSaveClassificationRequest}. */
export type CsSaveClassificationAsDraftRequest =
  ICsSaveClassificationAsDraftRequest<"du">;

export type {
  // The bucket descriptor of a classification task, for self-fetching mode.
  CsContentValidationData,
  // `options.documentViewerOptions` and its members.
  DocumentViewerFloatingButtonsOptions,
  DocumentViewerOptions,
  // The classification contracts the element loads and the save flows carry.
  IClassificationDocumentBoundsDTO,
  IClassificationResultDTO,
  // The `options` prop.
  IClassificationStationOptions,
  IClassifierResultDTO,
  // The `save` / `discardChanges` commands and the `onSaveResult` answer.
  ICsDiscardChangesCommand,
  ICsSaveCommand,
  // Payload of the exception callback, for handlers declared outside JSX.
  ICsSaveExceptionReportRequest,
  ICsSaveResult,
  // Typing for `customizationInfo`.
  ICustomizationInfoDTO,
  IFeatureCustomization,
  InteractionType,
  IReportAsExceptionDTO,
  SaveClassificationResult,
  // Payload of `onSplitClassifications`.
  SplitClassification,
  SplitClassifications,
};

export enum TelemetryEvent {
  Load = "ClassificationStation.Load",
  /**
   * One event per submit. Its status is the persistence outcome where the
   * widget did the write-back, and the attempt where the host owns it.
   */
  Submit = "ClassificationStation.Submit",
  ExceptionRequest = "ClassificationStation.ExceptionRequest",
}

export enum TelemetryStatus {
  Success = "ClassificationStation.Success",
  Error = "ClassificationStation.Error",
}

/** The UI languages the Classification Station ships translations for. */
export enum ClassificationStationLanguage {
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
 * Theme id the element accepts. `future-light` and `future-dark` are the
 * Apollo Modern themes. The web component's own `WcTheme`.
 */
export type CsTheme = WcTheme;

/**
 * The part of a file's artifacts the document viewer shows: the digitised
 * document model, its text and the document itself. Every
 * {@link CsDocumentArtifacts} is one.
 */
export interface CsViewerArtifacts {
  dom: DuFramework.DocumentEntity;
  text: string | undefined;
  /** The original document as a base64 data URL — drives the viewer. */
  original: string | undefined;
  /**
   * Station customization. Unset, every customization is off
   * (`{ FeatureCustomization: null }`).
   */
  customizationInfo?: ICustomizationInfoDTO;
}

/**
 * Everything the Classification Station needs to render one file: the
 * document types to classify into, the classification to review, the
 * digitised document model, and the document itself.
 *
 * Storage-agnostic — `fetchCsDocumentArtifacts` produces one of these from an
 * Orchestrator storage bucket, but a host holding the same pieces anywhere
 * else can build one by hand and pass it as the `artifacts` prop.
 */
export interface CsDocumentArtifacts extends CsViewerArtifacts {
  /**
   * The document types the reviewer may classify into — the taxonomy's
   * `DocumentTypes`, not the taxonomy itself.
   */
  docTypes: DuFramework.DocumentTypeEntity[];
  /**
   * The classification to load: the validated (draft) one once the reviewer
   * has saved one, else the classifier's. `null` is meaningful — it loads an
   * unclassified file.
   */
  classificationResults: IClassifierResultDTO | null;
}

/**
 * Where a widget gets its document. Two mutually-exclusive modes:
 *
 * 1. **Pre-fetched** — pass `artifacts` (and usually `documentId`). No HTTP
 *    call is made.
 * 2. **Self-fetching** — pass `sdk` + `data`. The widget reads the artifacts
 *    from the bucket paths on `data`, scoped to the folder `data` names.
 *
 * On a widget that saves, pass `artifacts` together with `sdk` + `data` to
 * skip the fetch but keep the built-in write-back.
 */
export interface CsArtifactsSourceOf<A extends CsViewerArtifacts> {
  /** SDK instance — required for self-fetching mode. */
  sdk?: UiPath;
  /**
   * The classification task's bucket descriptor — required for self-fetching
   * mode. Carries the bucket paths and the folder they live in (`FolderId` or
   * `FolderKey`).
   */
  data?: CsContentValidationData;
  /** Pre-fetched artifacts. When supplied, no fetch is performed. */
  artifacts?: A;
  /** Document id. Falls back to `data.DocumentId`. */
  documentId?: string;
}

/**
 * The data source of `ClassificationStation` and `ClassificationForm`, which
 * save to `ValidatedClassificationResultsPath` when given `sdk` + `data`.
 */
export type CsArtifactsSource = CsArtifactsSourceOf<CsDocumentArtifacts>;

/**
 * The data source of `ClassificationDocumentViewer`, which needs only the
 * document. A full {@link CsDocumentArtifacts} works too.
 */
export type CsViewerArtifactsSource = CsArtifactsSourceOf<CsViewerArtifacts>;

/**
 * The save flows `ClassificationStation` and `ClassificationForm` report.
 * Each always fires, and always carries the request the web component
 * produced.
 */
export interface CsSaveCallbacks {
  /**
   * The user pressed **Save**, or a `save` command submitted. `result` is
   * present only when the widget persisted the classification itself, i.e.
   * when it has `sdk` + `data` naming a folder. Otherwise the write-back is
   * yours — the exported `submitClassification` does what the widget would
   * have done.
   *
   * Completing the Action Center task is always the host's.
   */
  onSubmit?: (
    request: CsSaveClassificationRequest,
    result?: SaveClassificationResult,
  ) => void;
  /**
   * The user pressed **Save as draft**, or a `save` command with
   * `{ validate: false }` ran. Same contract as
   * {@link CsSaveCallbacks.onSubmit}; the host-side equivalent is
   * `saveClassificationAsDraft`.
   */
  onSaveAsDraft?: (
    request: CsSaveClassificationAsDraftRequest,
    result?: SaveClassificationResult,
  ) => void;
  /**
   * The user reported the file as an exception. The reason lives at
   * `request.exceptionReport.Reason`. The widget never persists this one: route
   * it yourself, typically via `OrchestratorDuModule.submitExceptionReport(...)`.
   */
  onReportException?: (request: ICsSaveExceptionReportRequest) => void;
}

/**
 * The state events of the station and the classification form, beyond the
 * save flows. Mirrors the rest of the web component's
 * `IClassificationStationStandaloneWcEventMap`.
 */
export interface ClassificationStationEventProps {
  /**
   * The classification has loaded — in the full station, once its document
   * viewer is ready too. Fires once per document.
   */
  onLoaded?: () => void;
  /**
   * Unsaved changes appeared (`true`) or were cleared. A flag set by any
   * mutation — gate an "unsaved work" prompt on it.
   */
  onDirtyChange?: (dirty: boolean) => void;
  /**
   * The classification differs structurally from the one loaded (or last
   * saved): group count, each group's document type and page count, and each
   * page's position. Assigning a reference sets `dirty` but not this.
   */
  onHasChangesChange?: (hasChanges: boolean) => void;
  /** The current split, as document type + compressed page range (`'1-3,5'`) pairs. */
  onSplitClassifications?: (split: SplitClassifications) => void;
  /**
   * The user asked to create a new document type. Only reachable with
   * `options.showCreateNewDocTypeOption`; the creation flow is the host's.
   */
  onCreateNewDocType?: () => void;
  /**
   * Answers every `save` command: `success`, plus an `error` when the element
   * refused the save (an invalid form, say) or the host's save failed. The
   * save callbacks fire as well when the save goes ahead.
   */
  onSaveResult?: (result: ICsSaveResult) => void;
}

/** Presentation props every Classification Station widget takes. */
export interface CsCommonProps {
  /** @default "light" */
  theme?: CsTheme;
  /** @default ClassificationStationLanguage.English */
  language?: ClassificationStationLanguage;
  /**
   * Display and behaviour options. Keys the element documents as "full
   * station only" do nothing on the form and viewer widgets. Assign a new
   * object to change them.
   */
  options?: IClassificationStationOptions;
  /**
   * Render the persistent element variant, which survives portal/DOM
   * detachment (e.g. tab switches) and is torn down via `forceDestroy()` when
   * the React component unmounts. @default false
   */
  persistent?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * What `ClassificationStation` and `ClassificationForm` share: the
 * classification editing, its commands and its events.
 */
export interface CsClassificationProps
  extends
    CsArtifactsSource,
    CsCommonProps,
    CsSaveCallbacks,
    ClassificationStationEventProps {
  /** Render without editing affordances. @default false */
  isReadonly?: boolean;
  /** Offer a **Save as draft** action. @default true */
  enableSaveAsDraft?: boolean;
  /**
   * Saves as **Submit** does, or as a draft with `{ validate: false }`. Pass a
   * new object for every save; `onSaveResult` answers it, and the save
   * callbacks fire as for the buttons.
   */
  save?: ICsSaveCommand;
  /**
   * `{ value: true }` discards every unsaved change, behind the same
   * confirmation dialog as **Discard**. Pass a new object each time.
   */
  discardChanges?: ICsDiscardChangesCommand;
}

/** Viewer-only inputs: how the document is rendered. */
export interface CsViewerRenderingProps {
  /** PDF viewer settings (the `IPDFSettings` / `DocumentSettings` shape). */
  pdfSettings?: unknown;
  /** Pre-rendered page images, one per page, used instead of rendering the PDF. */
  pageUris?: string[];
}

/** Props for `ClassificationStation`. See {@link CsArtifactsSource} for the data modes. */
export interface ClassificationStationProps
  extends CsClassificationProps, CsViewerRenderingProps {}

/**
 * Linking props for the two halves of the station. Give a
 * `ClassificationForm` and a `ClassificationDocumentViewer` the same
 * `instanceId` and they work as one station.
 */
export interface CsLinkProps {
  /**
   * Links this widget to the other half carrying the same value. Read once,
   * when the element is created; changing it later has no effect. Use a fresh
   * value to remount a linked pair on the same document.
   */
  instanceId?: string;
}

/**
 * Props for `ClassificationForm` — the classified groups, their pages and the
 * save actions, without the document viewer.
 */
export interface ClassificationFormProps
  extends CsClassificationProps, CsLinkProps {}

/** The events of `ClassificationDocumentViewer`. */
export interface ClassificationDocumentViewerEventProps {
  /** The document has loaded. Fires once per document, before `onReady`. */
  onLoaded?: () => void;
  /** The viewer is ready to display the document. */
  onReady?: () => void;
  /** The page in view changed, by scrolling or by the linked form (1-based). */
  onCurrentPageChange?: (page: number) => void;
  /** The document's page count is known (once ready). */
  onPageCountChange?: (pageCount: number) => void;
}

/**
 * Props for `ClassificationDocumentViewer` — the station's document viewer,
 * without the classification panel. It never saves.
 */
export interface ClassificationDocumentViewerProps
  extends
    CsViewerArtifactsSource,
    CsCommonProps,
    CsLinkProps,
    CsViewerRenderingProps,
    ClassificationDocumentViewerEventProps {}
