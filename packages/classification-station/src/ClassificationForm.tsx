import type {
  CsRepresentation,
  IClassificationFormStandaloneWcJsxProps,
} from "@uipath/du-classification-station-wc";
import {
  CLASSIFICATION_DOCUMENT_VIEWER_TAG,
  CLASSIFICATION_FORM_TAG,
  convertToPersistentTag,
} from "./loadClassificationStationWc.js";
import {
  classificationInputs,
  loadingFallback,
  renderWcElement,
  wcStyle,
} from "./renderWc.js";
import {
  ClassificationStationLanguage,
  type ClassificationFormProps,
} from "./types.js";
import { useClassificationWcRef } from "./useClassificationWcRef.js";
import { useResolvedArtifacts } from "./useResolvedArtifacts.js";
import { useWcReady } from "./useWcReady.js";

/**
 * The classification half of the Classification Station: the classified
 * groups, their pages and the save actions, without the document viewer.
 *
 * Saves exactly as `ClassificationStation` does — the same callbacks, and the
 * same write-back to `ValidatedClassificationResultsPath` when it has `sdk` +
 * `data` naming a folder, and to the producing span when it has `sdk` +
 * `processedDocument`.
 *
 * Give it and a `ClassificationDocumentViewer` the same `instanceId` and they
 * work as one station: selecting a group or a page scrolls the viewer, words
 * selected in the viewer can become a group's reference, and the page
 * thumbnails the viewer renders show here. Render both from the same parent,
 * with the same `artifacts`, so they mount together. On its own the form shows
 * a blank tile for each page.
 */
export function ClassificationForm<R extends CsRepresentation = "du">({
  sdk,
  data,
  processedDocument,
  artifacts: providedArtifacts,
  documentId: documentIdProp,
  instanceId,
  theme = "light",
  language = ClassificationStationLanguage.English,
  isReadonly = false,
  enableSaveAsDraft = true,
  persistent = false,
  options,
  save,
  discardChanges,
  className,
  style,
  ...callbacks
}: ClassificationFormProps<R>) {
  const { artifacts, error, documentId } = useResolvedArtifacts<R>({
    sdk,
    data,
    processedDocument,
    artifacts: providedArtifacts,
    documentId: documentIdProp,
  });
  const tag = persistent
    ? convertToPersistentTag(CLASSIFICATION_FORM_TAG)
    : CLASSIFICATION_FORM_TAG;
  // Waits for the viewer's tag too, so a linked viewer rendered beside this
  // form turns ready in the same commit: the form must not connect before it.
  const wcReady = useWcReady(
    tag,
    persistent
      ? convertToPersistentTag(CLASSIFICATION_DOCUMENT_VIEWER_TAG)
      : CLASSIFICATION_DOCUMENT_VIEWER_TAG,
  );
  const ref = useClassificationWcRef<R>(
    { sdk, data, processedDocument, ...callbacks },
    persistent,
  );

  if (error || !artifacts || !wcReady) return loadingFallback(error);

  const props: IClassificationFormStandaloneWcJsxProps<R> = {
    className,
    style: wcStyle(style),
    // An attribute, set before the element connects: the element reads it once.
    "instance-id": instanceId,
    theme,
    language,
    isReadonly,
    enableSaveAsDraft,
    options,
    dom: artifacts.dom,
    ...classificationInputs<R>(artifacts),
    customizationInfo: artifacts.customizationInfo,
    // Last of the inputs: the element waits for it, so it mounts once with its
    // data in place.
    documentId,
    save,
    discardChanges,
  };

  return renderWcElement(tag, props, ref);
}
