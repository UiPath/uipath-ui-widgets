import type { UiPath } from "@uipath/uipath-typescript/core";
import type { ProcessedDocument } from "./processedDocument/types.js";
import { useResolvedArtifacts } from "./useResolvedArtifacts.js";

/**
 * Fetches a Flow classification document's artifacts through the run that
 * produced it, tied to a component's lifecycle. The IXP counterpart of
 * `useCsDocumentArtifacts`, and the hook counterpart of
 * `fetchClassificationProcessedDocumentArtifacts`.
 *
 * Fetch once in a parent and pass the `artifacts` to a linked
 * `ClassificationForm<"ixp">` and `ClassificationDocumentViewer`, rather than
 * giving each one `sdk` + `processedDocument` to fetch for itself.
 */
export function useClassificationProcessedDocumentArtifacts(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
) {
  const { artifacts, error } = useResolvedArtifacts<"ixp">({
    sdk,
    processedDocument,
  });
  return { artifacts, error };
}
