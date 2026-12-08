import type {
  CsRepresentation,
  IClassificationStationStandaloneWcJsxProps,
} from "@uipath/du-classification-station-wc";
import {
  CLASSIFICATION_STATION_TAG,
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
  type ClassificationStationProps,
} from "./types.js";
import { useClassificationWcRef } from "./useClassificationWcRef.js";
import { useResolvedArtifacts } from "./useResolvedArtifacts.js";
import { useWcReady } from "./useWcReady.js";

/**
 * The Document Understanding Classification Station: page thumbnails, the
 * document viewer and the split/classify form, for a reviewer to confirm or
 * correct how a file was split into documents and which type each one is.
 *
 * Takes its file pre-fetched (`artifacts`), self-fetched from the bucket
 * paths on `data` (`sdk` + `data`), or self-fetched through the Flow run that
 * produced a `processedDocument` (`sdk` + `processedDocument`, on
 * `ClassificationStation<"ixp">`) — see {@link CsArtifactsSource}. Reports
 * every event in the element's `IClassificationStationStandaloneWcEventMap`:
 * the save flows through {@link CsSaveCallbacks}, the rest through
 * {@link ClassificationStationEventProps}.
 *
 * For a layout of your own, render its two halves instead:
 * `ClassificationForm` and `ClassificationDocumentViewer`.
 */
export function ClassificationStation<R extends CsRepresentation = "du">({
  sdk,
  data,
  processedDocument,
  artifacts: providedArtifacts,
  documentId: documentIdProp,
  theme = "light",
  language = ClassificationStationLanguage.English,
  isReadonly = false,
  enableSaveAsDraft = true,
  persistent = false,
  options,
  save,
  discardChanges,
  pdfSettings,
  pageUris,
  className,
  style,
  ...callbacks
}: ClassificationStationProps<R>) {
  const { artifacts, error, documentId } = useResolvedArtifacts<R>({
    sdk,
    data,
    processedDocument,
    artifacts: providedArtifacts,
    documentId: documentIdProp,
  });
  const tag = persistent
    ? convertToPersistentTag(CLASSIFICATION_STATION_TAG)
    : CLASSIFICATION_STATION_TAG;
  // Gate on the tag actually rendered, not always the base one.
  const wcReady = useWcReady(tag);
  const ref = useClassificationWcRef<R>(
    { sdk, data, processedDocument, ...callbacks },
    persistent,
  );

  if (error || !artifacts || !wcReady) return loadingFallback(error);

  const props: IClassificationStationStandaloneWcJsxProps<R> = {
    className,
    style: wcStyle(style),
    theme,
    language,
    isReadonly,
    enableSaveAsDraft,
    options,
    pdfSettings,
    pageUris,
    dom: artifacts.dom,
    text: artifacts.text,
    original: artifacts.original,
    originalFileName: artifacts.originalFileName,
    ...classificationInputs<R>(artifacts),
    customizationInfo: artifacts.customizationInfo,
    // Last on purpose: the element shows an idle screen until `documentId`
    // arrives, so assigning it after every data input mounts the station once,
    // with its data in place.
    documentId,
    // Commands after `documentId`, so one passed on the first render reaches a
    // station that has its document.
    save,
    discardChanges,
  };

  return renderWcElement(tag, props, ref);
}
