export { ClassificationStation } from "./ClassificationStation.js";
export { ClassificationForm } from "./ClassificationForm.js";
export { ClassificationDocumentViewer } from "./ClassificationDocumentViewer.js";
export { ClassificationStationLanguage } from "./types.js";
export type {
  ClassificationDocumentViewerEventProps,
  ClassificationDocumentViewerProps,
  ClassificationFormProps,
  ClassificationResultOf,
  ClassificationStationEventProps,
  ClassificationStationProps,
  CsArtifactsSource,
  CsArtifactsSourceOf,
  CsClassificationProps,
  CsCommonProps,
  CsContentValidationData,
  CsDocumentArtifacts,
  CsDocumentArtifactsOf,
  CsIxpDocumentArtifacts,
  CsLinkProps,
  CsRepresentation,
  CsSaveCallbacks,
  CsSaveClassificationAsDraftRequest,
  CsSaveClassificationRequest,
  CsTheme,
  CsViewerArtifacts,
  CsViewerArtifactsSource,
  CsViewerRenderingProps,
  DocumentViewerFloatingButtonsOptions,
  DocumentViewerOptions,
  IClassificationDocumentBoundsDTO,
  IClassificationResultDTO,
  IClassificationStationOptions,
  IClassifierResultDTO,
  ICsDiscardChangesCommand,
  ICsSaveCommand,
  ICsSaveExceptionReportRequest,
  ICsSaveResult,
  ICustomizationInfoDTO,
  IFeatureCustomization,
  InteractionType,
  IReportAsExceptionDTO,
  IXPClassificationAttribution,
  IXPClassificationDocumentTypeOption,
  IXPClassificationResult,
  IXPClassificationSegment,
  IXPClassificationTaxonomy,
  SaveClassificationResult,
  SplitClassification,
  SplitClassifications,
} from "./types.js";
export { useCsDocumentArtifacts } from "./useCsDocumentArtifacts.js";

// ─── Host-driven fetch & persistence ──────────────────────────────────────────
export { fetchCsDocumentArtifacts } from "./bucketArtifactsUtil.js";
export {
  saveClassificationAsDraft,
  submitClassification,
} from "./saveClassificationUtil.js";

// ─── IXP documents (ProcessedDocument) ────────────────────────────────────────
export { fetchClassificationProcessedDocumentArtifacts } from "./processedDocument/artifacts.js";
export { useClassificationProcessedDocumentArtifacts } from "./useClassificationProcessedDocumentArtifacts.js";
export {
  reportClassificationProcessedDocumentException,
  saveClassificationProcessedDocumentAsDraft,
  submitClassificationProcessedDocument,
} from "./processedDocument/save.js";
export { toValidatedClassificationProcessedDocument } from "./processedDocument/review.js";
export type { ValidatedClassificationProcessedDocument } from "./processedDocument/review.js";
export type {
  ProcessedDocument,
  ProcessedDocumentMetadata,
  ProcessedDocumentTaxonomy,
  ProcessedDocumentType,
} from "./processedDocument/types.js";

// ─── Web component loading ────────────────────────────────────────────────────
export {
  CLASSIFICATION_DOCUMENT_VIEWER_TAG,
  CLASSIFICATION_FORM_TAG,
  CLASSIFICATION_STATION_TAG,
  CS_WC_TAGS,
  configureClassificationStationWc,
} from "./loadClassificationStationWc.js";
export type { ClassificationStationWcConfig } from "./loadClassificationStationWc.js";
export { joinDeploymentUrl } from "./urlUtil.js";
