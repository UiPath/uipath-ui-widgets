import type { ICsSaveExceptionReportRequest } from "@uipath/du-classification-station-wc";
import type { UiPath } from "@uipath/uipath-typescript/core";
import { describeForHost, recordFeedback } from "../idpPlatform/index.js";
import type { SaveClassificationResult } from "../saveClassificationUtil.js";
import type {
  CsSaveClassificationAsDraftRequest,
  CsSaveClassificationRequest,
} from "../types.js";
import { validateClassificationProcessedDocument } from "./payload.js";
import {
  toValidatedClassificationProcessedDocument,
  type ValidatedClassificationProcessedDocument,
} from "./review.js";
import type { FeedbackWrite, ProcessedDocument } from "./types.js";

async function recordReview(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
  write: () => FeedbackWrite,
): Promise<SaveClassificationResult> {
  try {
    const { anchor } =
      validateClassificationProcessedDocument(processedDocument);
    await recordFeedback(sdk, anchor, write());
    return { success: true };
  } catch (error) {
    // The result goes to the host's callbacks, not telemetry, so it may carry
    // the service's detail.
    return { success: false, error: describeForHost(error) };
  }
}

/**
 * Records a submitted classification review of a {@link ProcessedDocument},
 * and returns the validated document as `result.processedDocument`: the
 * payload with its `result` replaced by `request.classification` and
 * `metadata.hitl.draft: false`. The downstream Flow node reads it from the
 * task completion, so complete the task with that document, verbatim,
 * whatever `success` says — a failed record write does not stop the review
 * from completing.
 */
export async function submitClassificationProcessedDocument(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
  request: CsSaveClassificationRequest<"ixp">,
): Promise<SaveClassificationResult> {
  let validated: ValidatedClassificationProcessedDocument;
  try {
    // An invalid payload is refused before anything is built, so a host never
    // completes a task with a document the station could not have reviewed.
    validateClassificationProcessedDocument(processedDocument);
    validated = toValidatedClassificationProcessedDocument(
      processedDocument,
      request.classification,
      false,
    );
  } catch (error) {
    return { success: false, error: describeForHost(error) };
  }
  const outcome = await recordReview(sdk, processedDocument, () => ({
    isPositive: true,
    metadata: JSON.stringify(validated),
  }));
  return { ...outcome, processedDocument: validated };
}

/**
 * Saves a draft of a classification review; the next load opens on it. Writes
 * the same record as a submit, flagged `metadata.hitl.draft: true` — what
 * makes a submit final is the host completing the task.
 */
export function saveClassificationProcessedDocumentAsDraft(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
  request: CsSaveClassificationAsDraftRequest<"ixp">,
): Promise<SaveClassificationResult> {
  return recordReview(sdk, processedDocument, () => ({
    isPositive: true,
    metadata: JSON.stringify(
      toValidatedClassificationProcessedDocument(
        processedDocument,
        request.classification,
        true,
      ),
    ),
  }));
}

/**
 * Records a classification {@link ProcessedDocument} rejected as an exception,
 * replacing any saved draft. As with a submit, completing the task is yours.
 */
export function reportClassificationProcessedDocumentException(
  sdk: UiPath,
  processedDocument: ProcessedDocument,
  request: ICsSaveExceptionReportRequest,
): Promise<SaveClassificationResult> {
  const reason = request.exceptionReport?.Reason ?? "";
  return recordReview(sdk, processedDocument, () => ({
    isPositive: false,
    comment: reason,
  }));
}
