import type { IClassificationStationStandaloneWcEventMap } from "@uipath/du-classification-station-wc";
import { useWcRef, type WcRefCallback } from "./bindWcEvents.js";
import { createSaveHandlers } from "./saveHandlers.js";
import type {
  ClassificationStationEventProps,
  CsArtifactsSource,
  CsSaveCallbacks,
} from "./types.js";

/**
 * The element ref of `ClassificationStation` and `ClassificationForm`, which
 * emit the same events: binds the save flows (persisting when `sdk` + `data`
 * name a folder) and the state events.
 */
export function useClassificationWcRef(
  {
    sdk,
    data,
    onSubmit,
    onSaveAsDraft,
    onReportException,
    onLoaded,
    onDirtyChange,
    onHasChangesChange,
    onSplitClassifications,
    onCreateNewDocType,
    onSaveResult,
  }: Pick<CsArtifactsSource, "sdk" | "data"> &
    CsSaveCallbacks &
    ClassificationStationEventProps,
  persistent: boolean,
): WcRefCallback {
  const { handleSubmit, handleSaveAsDraft, handleException } =
    createSaveHandlers(
      { sdk, data },
      { onSubmit, onSaveAsDraft, onReportException },
    );

  return useWcRef<IClassificationStationStandaloneWcEventMap<"du">>(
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
    },
    persistent,
  );
}
