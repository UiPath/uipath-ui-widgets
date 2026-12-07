import type {
  IXPExtraction,
  IXPReviewedExtraction,
} from "@uipath/du-validation-station-wc";
import type { UiPath } from "@uipath/uipath-typescript/core";
import {
  DigitizedDocumentRefusal,
  type FeedbackAnchor,
  createPlatformClient,
  fetchDigitizedDocument,
  ofKey,
  shareWhilePending,
} from "../idpPlatform/index.js";
import type { IxpDocumentArtifacts } from "../types.js";
import { refuse, validateProcessedDocument } from "./payload.js";
import { parseReview, toReviewedExtraction } from "./review.js";
import type { ProcessedDocument } from "./types.js";

// A failed lookup fails the load: opening on the payload's result instead
// would let the next save overwrite the reviewer's draft with it. Without a
// draft, the payload's own `confirmations` open confirmed.
async function resultToOpenOn(
  sdk: UiPath,
  anchor: FeedbackAnchor,
  payloadResult: IXPExtraction,
): Promise<IXPReviewedExtraction> {
  const record = await createPlatformClient(sdk).findFeedback(anchor);
  const recorded = record?.metadata ? parseReview(record.metadata) : null;
  return recorded ?? toReviewedExtraction(payloadResult);
}

// Loads under way, by SDK and payload. React's StrictMode runs effects twice in
// development, and a host may remount quickly; both would otherwise send every
// request again. Keyed by the payload object, not its trace, so two payloads
// never share a result, and dropped once settled: a later load fetches afresh,
// and a failed one is never reused.
const loadsInFlight = new WeakMap<
  UiPath,
  WeakMap<ProcessedDocument, Promise<IxpDocumentArtifacts>>
>();

/**
 * Fetches a {@link ProcessedDocument}'s artifacts, ready to pass as the
 * `artifacts` prop — the same fetch the widgets run when given `sdk` +
 * `processedDocument`. Opens on the draft last saved against the producing
 * span, else on the payload's result. A call while the same `sdk` is already
 * loading the same `processedDocument` shares that load.
 *
 * @throws if the payload is not a renderable extraction, or its run's trace
 * does not describe exactly one digitized document for its pipeline run.
 */
export function fetchProcessedDocumentArtifacts(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
): Promise<IxpDocumentArtifacts> {
  return shareWhilePending(
    ofKey(loadsInFlight, sdk, () => new WeakMap()),
    processedDocument,
    () => loadArtifacts(sdk, processedDocument),
  );
}

async function loadArtifacts(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
): Promise<IxpDocumentArtifacts> {
  const { taxonomy, extraction, anchor, pipelineRunId } =
    validateProcessedDocument(processedDocument);

  const [document, extractionResult] = await Promise.all([
    fetchDigitizedDocument(sdk, {
      traceId: anchor.traceId,
      folderKey: anchor.folderKey,
      pipelineRunId,
    }).catch((error: unknown) => {
      if (error instanceof DigitizedDocumentRefusal) refuse(error.reason);
      throw error;
    }),
    resultToOpenOn(sdk, anchor, extraction),
  ]);

  return {
    taxonomy,
    extractionResult,
    dom: document.dom,
    text: document.text,
    customizationInfo: {},
    original: document.original,
  };
}
