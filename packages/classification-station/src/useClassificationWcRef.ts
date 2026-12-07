import type {
  CsRepresentation,
  IClassificationStationStandaloneWcEventMap,
} from "@uipath/du-classification-station-wc";
import type { CsContentValidationData } from "@uipath/du-utils";
import type { UiPath } from "@uipath/uipath-typescript/core";
import { useWcRef, type WcRefCallback } from "./bindWcEvents.js";
import type { ProcessedDocument } from "./processedDocument/types.js";
import { createSaveHandlers } from "./saveHandlers.js";
import type {
  ClassificationStationEventProps,
  CsSaveCallbacks,
} from "./types.js";

/**
 * The element ref of `ClassificationStation` and `ClassificationForm`, which
 * emit the same events: binds the save flows (persisting when `sdk` + `data`
 * name a folder, or `sdk` + `processedDocument` is given) and the state events.
 */
export function useClassificationWcRef<R extends CsRepresentation = "du">(
  {
    sdk,
    data,
    processedDocument,
    onSubmit,
    onSaveAsDraft,
    onReportException,
    onLoaded,
    onDirtyChange,
    onHasChangesChange,
    onSplitClassifications,
    onCreateNewDocType,
    onSaveResult,
    onResultChanged,
  }: {
    sdk?: UiPath;
    data?: CsContentValidationData;
    processedDocument?: ProcessedDocument;
  } & CsSaveCallbacks<R> &
    ClassificationStationEventProps<R>,
  persistent: boolean,
): WcRefCallback {
  const { handleSubmit, handleSaveAsDraft, handleException } =
    createSaveHandlers<R>(
      { sdk, data, processedDocument },
      { onSubmit, onSaveAsDraft, onReportException },
    );

  return useWcRef<IClassificationStationStandaloneWcEventMap<R>>(
    {
      loaded: onLoaded ? () => onLoaded() : undefined,
      dirty: onDirtyChange,
      hasChanges: onHasChangesChange,
      splitClassifications: onSplitClassifications,
      createNewDocType: onCreateNewDocType,
      saveClassificationRequest: handleSubmit,
      saveClassificationAsDraftRequest: handleSaveAsDraft,
      saveExceptionReportRequest: handleException,
      saveResult: onSaveResult,
      resultChanged: onResultChanged,
    },
    persistent,
  );
}
