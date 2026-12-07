import type {
  IXPClassificationResult,
  IXPClassificationTaxonomy,
} from "@uipath/du-classification-station-wc";
import {
  type DigitizedDocumentContext,
  type FeedbackAnchor,
  IDP_CLASSIFICATION_FEEDBACK_TYPE,
} from "../idpPlatform/index.js";
import type { ProcessedDocument } from "./types.js";

export function refuse(reason: string): never {
  throw new Error(`Cannot classify this ProcessedDocument: ${reason}.`);
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Whether `taxonomy` lists at least one document type: an IXP classification
 * schema, whose `segments` items name their `documentTypeName` options.
 */
export function isIXPClassificationTaxonomy(
  taxonomy: unknown,
): taxonomy is IXPClassificationTaxonomy {
  if (!isObject(taxonomy) || !isObject(taxonomy.properties)) return false;
  const segments = taxonomy.properties.segments;
  if (!isObject(segments) || !isObject(segments.items)) return false;
  const properties = segments.items.properties;
  if (!isObject(properties) || !isObject(properties.documentTypeName)) {
    return false;
  }
  const options = properties.documentTypeName.anyOf;
  return Array.isArray(options) && options.length > 0;
}

const isSegment = (value: unknown): boolean =>
  isObject(value) &&
  typeof value.documentTypeName === "string" &&
  (value.pageRange === undefined || typeof value.pageRange === "string");

/**
 * Whether `result` is an IXP classification: `output.segments`, each a
 * `documentTypeName` and an optional `pageRange`, plus an `attribution` map
 * (empty is fine: its segments load with confidence 0).
 */
export function isIXPClassificationResult(
  result: unknown,
): result is IXPClassificationResult {
  return (
    isObject(result) &&
    isObject(result.output) &&
    Array.isArray(result.output.segments) &&
    result.output.segments.every(isSegment) &&
    isObject(result.attribution)
  );
}

/**
 * Refuses a payload whose document cannot be read: the artifacts are
 * unreachable without `traceId` and `folderKey`, and without `pipelineRunId`
 * the document cannot be told apart from the Flow run's other documents on the
 * trace. All the document viewer needs.
 */
export function validateDigitizedDocumentContext(
  processedDocument: ProcessedDocument,
): DigitizedDocumentContext {
  const { traceId, folderKey, pipelineRunId } =
    processedDocument.metadata ?? {};
  if (!isNonEmptyString(traceId)) refuse("metadata.traceId is empty");
  if (!isNonEmptyString(folderKey)) refuse("metadata.folderKey is empty");
  if (!isNonEmptyString(pipelineRunId)) {
    refuse("metadata.pipelineRunId is empty");
  }
  return { traceId, folderKey, pipelineRunId };
}

export interface ValidatedClassificationPayload {
  taxonomy: IXPClassificationTaxonomy;
  classification: IXPClassificationResult;
  anchor: FeedbackAnchor;
  context: DigitizedDocumentContext;
}

/**
 * Refuses a payload the station cannot classify: anything but a
 * classification, a taxonomy without document types, a result that is not an
 * IXP classification, or metadata a review cannot be recorded against.
 */
export function validateClassificationProcessedDocument(
  processedDocument: ProcessedDocument,
): ValidatedClassificationPayload {
  const { type, taxonomy, result } = processedDocument;
  if (type !== "Classification") {
    refuse("type is not Classification");
  }
  if (!isIXPClassificationTaxonomy(taxonomy)) {
    refuse("taxonomy lists no documentTypeName options");
  }
  if (!isIXPClassificationResult(result)) {
    refuse(
      "result is not an IXP classification (output.segments + attribution)",
    );
  }
  const spanId = processedDocument.metadata?.spanId;
  if (!isNonEmptyString(spanId)) refuse("metadata.spanId is empty");
  const context = validateDigitizedDocumentContext(processedDocument);

  return {
    taxonomy,
    classification: result,
    anchor: {
      traceId: context.traceId,
      spanId,
      folderKey: context.folderKey,
      feedbackType: IDP_CLASSIFICATION_FEEDBACK_TYPE,
    },
    context,
  };
}
