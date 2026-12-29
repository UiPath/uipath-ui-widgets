export { ValidationStationLanguage } from "./types.js";
export type {
  DuArtifactsSource,
  ValidationStationArtifactsSource,
} from "./useResolvedArtifacts.js";
export type {
  DeleteFieldValueByPath,
  DeleteFieldValueByPathResult,
  DuCommonProps,
  DocumentViewerOptions,
  DuDocumentArtifacts,
  DuSaveCallbacks,
  DuTheme,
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
  IxpDocumentArtifacts,
  IXPExtraction,
  IXPReviewedExtraction,
  IXPTaxonomy,
  SaveValidatedDataResult,
  SelectAndFocusFieldValueByPath,
  SelectAndFocusFieldValueByPathResult,
  SetFieldValueByPath,
  SetFieldValueByPathResult,
  ValidationStationEventProps,
  ValidationStationIntendedUse,
  ValidationStationArtifacts,
  ValidationStationProps,
  VsAnyRepresentationStateEventProps,
  VsSaveResultEventProps,
  VsStateEventProps,
} from "./types.js";
export { ValidationStation } from "./ValidationStation.js";
export { useDuDocumentArtifacts } from "./useDuDocumentArtifacts.js";

// ─── Host-driven fetch & persistence ──────────────────────────────────────────
export { fetchDuDocumentArtifacts } from "./bucketArtifactsUtil.js";
export {
  saveValidatedDataAsDraft,
  submitValidatedData,
} from "./saveValidatedDataUtil.js";

// ─── IXP documents (ProcessedDocument) ────────────────────────────────────────
export { fetchProcessedDocumentArtifacts } from "./processedDocument/artifacts.js";
export { useProcessedDocumentArtifacts } from "./useProcessedDocumentArtifacts.js";
export {
  reportProcessedDocumentException,
  saveProcessedDocumentAsDraft,
  submitProcessedDocument,
} from "./processedDocument/save.js";
export { toValidatedProcessedDocument } from "./processedDocument/review.js";
export type { ValidatedProcessedDocument } from "./processedDocument/review.js";
export type {
  ProcessedDocument,
  ProcessedDocumentMetadata,
  ProcessedDocumentTaxonomy,
  ProcessedDocumentType,
} from "./processedDocument/types.js";

// ─── Reasoning capture ────────────────────────────────────────────────────────
export {
  buildFieldReasoning,
  buildReasoning,
} from "./reasoning/fieldCorrections.js";
export type {
  FieldReasoning,
  FieldReasoningMap,
  Reasoning,
  ReasoningCriticality,
  ReasoningDecision,
  ReasoningGuidance,
  ReasoningReason,
} from "./reasoning/types.js";

// ─── Web component loading ────────────────────────────────────────────────────
export {
  configureValidationStationWc,
  DU_WC_TAGS,
  VALIDATION_STATION_TAG,
} from "./loadValidationStationWc.js";
export type { ValidationStationWcConfig } from "./loadValidationStationWc.js";
export { joinDeploymentUrl } from "./urlUtil.js";

// ─── Subcomponents ────────────────────────────────────────────────────────────
export { BusinessRulesPanel } from "./subcomponents/BusinessRulesPanel.js";
export { DocumentTypeField } from "./subcomponents/DocumentTypeField.js";
export { FieldsForm } from "./subcomponents/FieldsForm.js";
export { TableEditor } from "./subcomponents/TableEditor.js";
export { DocumentViewer } from "./subcomponents/DocumentViewer.js";
export type {
  BusinessRulesPanelProps,
  DocumentTypeFieldProps,
  FieldsFormProps,
  TableEditorProps,
  DocumentViewerProps,
  IxpCapableSubcomponentCommonProps,
  SubcomponentCommandProps,
  SubcomponentCommonProps,
} from "./subcomponents/types.js";
