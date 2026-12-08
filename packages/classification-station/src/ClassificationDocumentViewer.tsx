import type {
  IClassificationDocumentViewerStandaloneWcEventMap,
  IClassificationDocumentViewerStandaloneWcJsxProps,
} from "@uipath/du-classification-station-wc";
import { useWcRef } from "./bindWcEvents.js";
import {
  CLASSIFICATION_DOCUMENT_VIEWER_TAG,
  CLASSIFICATION_FORM_TAG,
  convertToPersistentTag,
} from "./loadClassificationStationWc.js";
import { loadingFallback, renderWcElement, wcStyle } from "./renderWc.js";
import {
  ClassificationStationLanguage,
  type ClassificationDocumentViewerProps,
} from "./types.js";
import { useResolvedArtifacts } from "./useResolvedArtifacts.js";
import { useWcReady } from "./useWcReady.js";

/**
 * The document-viewer half of the Classification Station, without the
 * classification panel. It never saves. It takes a document in either
 * representation; given `sdk` + `processedDocument`, it reads only the
 * document, not the review.
 *
 * With the same `instanceId` as a `ClassificationForm` the two work as one
 * station; it then takes the page order from the form. Render both from the
 * same parent, with the same `artifacts`, so they mount together — a viewer
 * mounted after its form has loaded never finishes loading. Without an
 * `instanceId` it shows the pages in document order.
 */
export const ClassificationDocumentViewer: React.FC<
  ClassificationDocumentViewerProps
> = ({
  sdk,
  data,
  processedDocument,
  artifacts: providedArtifacts,
  documentId: documentIdProp,
  instanceId,
  theme = "light",
  language = ClassificationStationLanguage.English,
  persistent = false,
  options,
  pdfSettings,
  pageUris,
  className,
  style,
  onLoaded,
  onReady,
  onCurrentPageChange,
  onPageCountChange,
}) => {
  const { artifacts, error, documentId } = useResolvedArtifacts(
    {
      sdk,
      data,
      processedDocument,
      artifacts: providedArtifacts,
      documentId: documentIdProp,
    },
    "viewer",
  );
  const tag = persistent
    ? convertToPersistentTag(CLASSIFICATION_DOCUMENT_VIEWER_TAG)
    : CLASSIFICATION_DOCUMENT_VIEWER_TAG;
  // Waits for the form's tag too, so a linked pair turns ready in one commit.
  const wcReady = useWcReady(
    tag,
    persistent
      ? convertToPersistentTag(CLASSIFICATION_FORM_TAG)
      : CLASSIFICATION_FORM_TAG,
  );
  const ref = useWcRef<IClassificationDocumentViewerStandaloneWcEventMap>(
    {
      loaded: onLoaded ? () => onLoaded() : undefined,
      ready: onReady ? () => onReady() : undefined,
      currentPageChange: onCurrentPageChange,
      pageCountChange: onPageCountChange,
    },
    persistent,
  );

  if (error || !artifacts || !wcReady) return loadingFallback(error);

  const props: IClassificationDocumentViewerStandaloneWcJsxProps = {
    className,
    style: wcStyle(style),
    // An attribute, set before the element connects: the element reads it once.
    "instance-id": instanceId,
    theme,
    language,
    options,
    pdfSettings,
    pageUris,
    dom: artifacts.dom,
    text: artifacts.text,
    original: artifacts.original,
    originalFileName: artifacts.originalFileName,
    customizationInfo: artifacts.customizationInfo,
    // Last: the element waits for it, so it mounts once with its data in place.
    documentId,
  };

  return renderWcElement(tag, props, ref);
};
