import type { IXPClassificationResult } from "@uipath/du-classification-station-wc";
import {
  isProcessedDocument,
  type ProcessedDocumentHitl,
} from "@uipath/du-utils";
import { isIXPClassificationResult } from "./payload.js";
import type { ProcessedDocument, ProcessedDocumentMetadata } from "./types.js";

/**
 * A classification {@link ProcessedDocument} after a human-in-the-loop review:
 * the payload the widget was given, with its `result` replaced by the reviewed
 * classification and `metadata.hitl.draft` telling a draft from a submit.
 *
 * It is what a review's Feedback record holds as `metadata`, serialized, and,
 * from a submit, what the host completes the task with.
 */
export interface ValidatedClassificationProcessedDocument extends ProcessedDocument {
  /** The reviewed classification. A submit's attributes every segment with confidence 1. */
  result: IXPClassificationResult;
  metadata: ProcessedDocumentMetadata & {
    /** Human-in-the-loop state, absent on a producer's output. */
    hitl: ProcessedDocumentHitl;
  };
}

/**
 * The validated {@link ProcessedDocument}: `processedDocument` with `result`
 * replaced by `classification` and `metadata.hitl.draft` set.
 *
 * Complete the Action Center task with a submit's document, verbatim: the node
 * downstream reads it as its output.
 *
 * @throws if `classification` is not an IXP classification.
 */
export function toValidatedClassificationProcessedDocument(
  processedDocument: ProcessedDocument,
  classification: unknown,
  draft: boolean,
): ValidatedClassificationProcessedDocument {
  if (!isIXPClassificationResult(classification)) {
    throw new Error(
      "classification is not an IXP classification, so it cannot be recorded against a ProcessedDocument.",
    );
  }
  return {
    ...processedDocument,
    result: classification,
    metadata: { ...processedDocument.metadata, hitl: { draft } },
  };
}

/**
 * The classification a review's record holds, draft or submitted, or `null`
 * when the metadata is not a validated classification
 * {@link ProcessedDocument} — the document then opens on the payload's result.
 */
export function parseClassificationReview(
  metadata: string,
): IXPClassificationResult | null {
  try {
    const parsed: unknown = JSON.parse(metadata);
    return isProcessedDocument(parsed) &&
      parsed.type === "Classification" &&
      isIXPClassificationResult(parsed.result)
      ? parsed.result
      : null;
  } catch {
    return null;
  }
}
