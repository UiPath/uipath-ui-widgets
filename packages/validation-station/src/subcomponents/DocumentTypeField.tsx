import type {
  IDocumentTypeFieldStandaloneWcEventMap,
  IDocumentTypeFieldStandaloneWcJsxProps,
} from "@uipath/du-validation-station-wc";
import { useWcRef } from "../bindWcEvents.js";
import { DU_WC_TAGS } from "../loadValidationStationWc.js";
import { renderWcElement, resolveArtifacts } from "./shared.js";
import type { DocumentTypeFieldProps } from "./types.js";
import { useWcElement } from "./useWcElement.js";

/**
 * React wrapper for `<ui-du-document-type-field-standalone-wc-element>` — a
 * lightweight document-type selector. Share its store with a fields-form /
 * viewer via a common `instanceId` so a document-type change propagates.
 */
export const DocumentTypeField: React.FC<DocumentTypeFieldProps> = ({
  instanceId,
  theme,
  language,
  isReadonly,
  persistent,
  className,
  style,
  options,
  onLoaded,
  onDocumentTypeChanged,
  onPanelOpenChange,
  ...dataSource
}) => {
  const { artifacts, error, wcReady, tag, commonProps } = useWcElement({
    baseTag: DU_WC_TAGS.documentTypeField,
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
  const ref = useWcRef<IDocumentTypeFieldStandaloneWcEventMap>(
    {
      loaded: onLoaded,
      documentTypeChanged: onDocumentTypeChanged,
      panelOpenChange: onPanelOpenChange,
    },
    persistent,
  );

  const gate = resolveArtifacts(error, wcReady, artifacts);
  if (!gate.ready) return gate.fallback;
  const { taxonomy, extractionResult, customizationInfo } = gate.artifacts;

  const props: IDocumentTypeFieldStandaloneWcJsxProps = {
    ...commonProps,
    options,
    taxonomy,
    extractionResult,
    customizationInfo,
  };

  return renderWcElement(tag, props, ref);
};
