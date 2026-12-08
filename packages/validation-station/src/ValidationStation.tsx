import type {
  IValidationStationStandaloneWcEventMap,
  IValidationStationStandaloneWcJsxProps,
} from "@uipath/du-validation-station-wc";
import { useWcRef } from "./bindWcEvents.js";
import {
  convertToPersistentTag,
  VALIDATION_STATION_TAG,
} from "./loadValidationStationWc.js";
import { createSaveHandlers } from "./saveHandlers.js";
import { renderWcElement, resolveArtifacts } from "./subcomponents/shared.js";
import {
  ValidationStationLanguage,
  type ValidationStationProps,
} from "./types.js";
import { useResolvedArtifacts } from "./useResolvedArtifacts.js";
import { useWcReady } from "./useWcReady.js";

/**
 * The all-in-one Document Understanding Validation Station: document viewer,
 * fields form, table editor, business rules and save actions in one element.
 *
 * Takes its document pre-fetched (`artifacts`), self-fetched from the bucket
 * paths on `data` (`sdk` + `data`), or self-fetched through a Flow run
 * (`sdk` + `processedDocument`) — see {@link DuArtifactsSource}. The document
 * may be a Document Understanding document (`DocumentTaxonomy` +
 * `ExtractionResult`) or an IXP document (`IXPTaxonomy` + `IXPExtraction`).
 *
 * Reports every event in the element's public
 * `IValidationStationStandaloneWcEventMap`: the save flows through
 * {@link DuSaveCallbacks}, and the edit, validity, command-outcome and panel
 * events through {@link ValidationStationEventProps}.
 */
export const ValidationStation: React.FC<ValidationStationProps> = ({
  sdk,
  data,
  artifacts: providedArtifacts,
  processedDocument,
  documentId: documentIdProp,
  theme = "light",
  language = ValidationStationLanguage.English,
  isReadonly = false,
  persistent = false,
  options,
  save,
  discardChanges,
  setFieldValueByPath,
  selectAndFocusFieldValueByPath,
  deleteFieldValueByPath,
  onSubmit,
  onSaveAsDraft,
  onReportException,
  onLoaded,
  onDirtyChange,
  onIsValidChange,
  onDocumentTypeChanged,
  onExtractionResultChanged,
  onFieldValueSelected,
  onFieldValueChanged,
  onBusinessRulesEvaluated,
  onSaveResult,
  onSetFieldValueByPathResult,
  onSelectAndFocusFieldValueByPathResult,
  onDeleteFieldValueByPathResult,
  onFieldsPanelWidthChanged,
  onFieldsPanelSideChanged,
  onWcMessage,
}) => {
  const { artifacts, error, documentId } = useResolvedArtifacts({
    sdk,
    data,
    artifacts: providedArtifacts,
    processedDocument,
    documentId: documentIdProp,
  });
  const tag = persistent
    ? convertToPersistentTag(VALIDATION_STATION_TAG)
    : VALIDATION_STATION_TAG;
  // Gate on the tag actually rendered, not always the base one.
  const wcReady = useWcReady(tag);

  const { handleSubmit, handleSaveAsDraft, handleException } =
    createSaveHandlers(
      { sdk, data, processedDocument },
      { onSubmit, onSaveAsDraft, onReportException },
    );

  const ref = useWcRef<IValidationStationStandaloneWcEventMap>(
    {
      loaded: onLoaded,
      dirty: onDirtyChange,
      isValid: onIsValidChange,
      documentTypeChanged: onDocumentTypeChanged,
      extractionResultChanged: onExtractionResultChanged,
      fieldValueSelected: onFieldValueSelected,
      fieldValueChanged: onFieldValueChanged,
      businessRulesEvaluated: onBusinessRulesEvaluated,
      saveResult: onSaveResult,
      setFieldValueByPathResult: onSetFieldValueByPathResult,
      selectAndFocusFieldValueByPathResult:
        onSelectAndFocusFieldValueByPathResult,
      deleteFieldValueByPathResult: onDeleteFieldValueByPathResult,
      fieldsPanelWidthChanged: onFieldsPanelWidthChanged,
      fieldsPanelSideChanged: onFieldsPanelSideChanged,
      "ui-du-vs-wc-message": onWcMessage,
      saveValidatedDataRequest: handleSubmit,
      saveValidatedDataAsDraftRequest: handleSaveAsDraft,
      saveExceptionReportRequest: handleException,
    },
    persistent,
  );

  const gate = resolveArtifacts(error, wcReady, artifacts);
  if (!gate.ready) return gate.fallback;

  const props: IValidationStationStandaloneWcJsxProps = {
    theme,
    language,
    isReadonly,
    enableSaveAsDraft: true,
    documentId,
    taxonomy: gate.artifacts.taxonomy,
    extractionResult: gate.artifacts.extractionResult,
    predictedExtractionResult: gate.artifacts.predictedExtractionResult,
    dom: gate.artifacts.dom,
    text: gate.artifacts.text,
    customizationInfo: gate.artifacts.customizationInfo,
    original: gate.artifacts.original,
    originalFileName: gate.artifacts.originalFileName,
    options,
    save,
    discardChanges,
    setFieldValueByPath,
    selectAndFocusFieldValueByPath,
    deleteFieldValueByPath,
  };

  return renderWcElement(tag, props, ref);
};
