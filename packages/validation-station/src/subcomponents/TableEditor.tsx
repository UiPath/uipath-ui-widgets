import type {
  ITableEditorStandaloneWcEventMap,
  ITableEditorStandaloneWcJsxProps,
} from "@uipath/du-validation-station-wc";
import { useWcRef } from "../bindWcEvents.js";
import { DU_WC_TAGS } from "../loadValidationStationWc.js";
import { renderWcElement, resolveArtifacts } from "./shared.js";
import type { TableEditorProps } from "./types.js";
import { useWcElement } from "./useWcElement.js";

/**
 * React wrapper for `<ui-du-table-editor-standalone-wc-element>` — an
 * inline editor for a single extracted table. Edit-only (no save flow): persist
 * via `onExtractionResultChanged` / `onFieldValueChanged` / `onDirtyChange`. It
 * renders a table only while a table field is selected in the store — select
 * one via `selectAndFocusFieldValueByPath` (use `valueIndex: -1` to target the
 * table itself) or from a sibling element sharing the same `instanceId`.
 *
 * Takes a Document Understanding or an IXP document; `onExtractionResultChanged`
 * reports in the representation it was given.
 */
export const TableEditor: React.FC<TableEditorProps> = ({
  instanceId,
  theme,
  language,
  isReadonly,
  persistent,
  className,
  style,
  options,
  isTableSelectionEnabled,
  isDrawingTableSelectionCells,
  applyTableSelection,
  setFieldValueByPath,
  selectAndFocusFieldValueByPath,
  deleteFieldValueByPath,
  discardChanges,
  onLoaded,
  onDirtyChange,
  onDocumentTypeChanged,
  onExtractionResultChanged,
  onFieldValueSelected,
  onFieldValueChanged,
  onBusinessRulesEvaluated,
  onSetFieldValueByPathResult,
  onSelectAndFocusFieldValueByPathResult,
  onDeleteFieldValueByPathResult,
  onWcMessage,
  onTableSelectionEvent,
  onClosed,
  ...dataSource
}) => {
  const { artifacts, error, wcReady, tag, commonProps } = useWcElement({
    baseTag: DU_WC_TAGS.tableEditor,
    dataSource,
    common: {
      instanceId,
      theme,
      language,
      isReadonly,
      persistent,
      className,
      style,
    },
  });
  const ref = useWcRef<ITableEditorStandaloneWcEventMap>(
    {
      loaded: onLoaded,
      dirty: onDirtyChange,
      documentTypeChanged: onDocumentTypeChanged,
      extractionResultChanged: onExtractionResultChanged,
      fieldValueSelected: onFieldValueSelected,
      fieldValueChanged: onFieldValueChanged,
      businessRulesEvaluated: onBusinessRulesEvaluated,
      setFieldValueByPathResult: onSetFieldValueByPathResult,
      selectAndFocusFieldValueByPathResult:
        onSelectAndFocusFieldValueByPathResult,
      deleteFieldValueByPathResult: onDeleteFieldValueByPathResult,
      "ui-du-vs-wc-message": onWcMessage,
      tableSelectionEvent: onTableSelectionEvent,
      closed: onClosed,
    },
    persistent,
  );

  const gate = resolveArtifacts(error, wcReady, artifacts);
  if (!gate.ready) return gate.fallback;
  const {
    taxonomy,
    extractionResult,
    predictedExtractionResult,
    customizationInfo,
  } = gate.artifacts;

  const props: ITableEditorStandaloneWcJsxProps = {
    ...commonProps,
    isTableSelectionEnabled,
    isDrawingTableSelectionCells,
    applyTableSelection,
    options,
    discardChanges,
    setFieldValueByPath,
    selectAndFocusFieldValueByPath,
    deleteFieldValueByPath,
    taxonomy,
    extractionResult,
    predictedExtractionResult,
    customizationInfo,
  };

  return renderWcElement(tag, props, ref);
};
