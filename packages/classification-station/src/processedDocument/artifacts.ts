import type { IXPClassificationResult } from "@uipath/du-classification-station-wc";
import type { UiPath } from "@uipath/uipath-typescript/core";
import {
  type DigitizedDocument,
  DigitizedDocumentRefusal,
  type DigitizedDocumentContext,
  type FeedbackAnchor,
  createPlatformClient,
  fetchDigitizedDocument,
  ofKey,
  shareWhilePending,
} from "../idpPlatform/index.js";
import type { CsIxpDocumentArtifacts, CsViewerArtifacts } from "../types.js";
import {
  refuse,
  validateClassificationProcessedDocument,
  validateDigitizedDocumentContext,
} from "./payload.js";
import { parseClassificationReview } from "./review.js";
import type { ProcessedDocument } from "./types.js";

// A failed lookup fails the load: opening on the payload's result instead
// would let the next save overwrite the reviewer's draft with it.
async function resultToOpenOn(
  sdk: UiPath,
  anchor: FeedbackAnchor,
  payloadResult: IXPClassificationResult,
): Promise<IXPClassificationResult> {
  const record = await createPlatformClient(sdk).findFeedback(anchor);
  const recorded = record?.metadata
    ? parseClassificationReview(record.metadata)
    : null;
  return recorded ?? payloadResult;
}

// The trace names the station's refusals in its own words.
const readDocument = (
  sdk: UiPath,
  context: DigitizedDocumentContext,
): Promise<DigitizedDocument> =>
  fetchDigitizedDocument(sdk, context).catch((error: unknown) => {
    if (error instanceof DigitizedDocumentRefusal) refuse(error.reason);
    throw error;
  });

// Loads under way, by SDK and payload. React's StrictMode runs effects twice in
// development, and a host may remount quickly; both would otherwise send every
// request again. Keyed by the payload object, so two payloads never share a
// result, and dropped once settled: a failed load is never reused.
const loadsInFlight = new WeakMap<
  UiPath,
  WeakMap<ProcessedDocument, Promise<CsIxpDocumentArtifacts>>
>();
const viewerLoadsInFlight = new WeakMap<
  UiPath,
  WeakMap<ProcessedDocument, Promise<CsViewerArtifacts>>
>();

/**
 * Fetches a classification {@link ProcessedDocument}'s artifacts, ready to pass
 * as the `artifacts` prop of `ClassificationStation<'ixp'>` or
 * `ClassificationForm<'ixp'>` — the same fetch the widgets run when given
 * `sdk` + `processedDocument`. Opens on the review last saved against the
 * producing span, else on the payload's result. A call while the same `sdk` is
 * already loading the same `processedDocument` shares that load.
 *
 * @throws if the payload is not a classification the station can render, or
 * its run's trace does not describe exactly one digitized document for its
 * pipeline run.
 */
export function fetchClassificationProcessedDocumentArtifacts(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
): Promise<CsIxpDocumentArtifacts> {
  return shareWhilePending(
    ofKey(loadsInFlight, sdk, () => new WeakMap()),
    processedDocument,
    () => loadArtifacts(sdk, processedDocument),
  );
}

async function loadArtifacts(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
): Promise<CsIxpDocumentArtifacts> {
  const { taxonomy, classification, anchor, context } =
    validateClassificationProcessedDocument(processedDocument);

  const [document, classificationResults] = await Promise.all([
    readDocument(sdk, context),
    resultToOpenOn(sdk, anchor, classification),
  ]);

  return {
    docTypes: taxonomy,
    classificationResults,
    dom: document.dom,
    text: document.text,
    original: document.original,
    customizationInfo: { FeatureCustomization: null },
  };
}

/**
 * The viewer's share of {@link fetchClassificationProcessedDocumentArtifacts}:
 * the digitized document only, without the review lookup.
 */
export function fetchClassificationProcessedDocumentViewerArtifacts(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
): Promise<CsViewerArtifacts> {
  return shareWhilePending(
    ofKey(viewerLoadsInFlight, sdk, () => new WeakMap()),
    processedDocument,
    async () => {
      const context = validateDigitizedDocumentContext(processedDocument);
      const { dom, text, original } = await readDocument(sdk, context);
      return {
        dom,
        text,
        original,
        customizationInfo: { FeatureCustomization: null },
      };
    },
  );
}
