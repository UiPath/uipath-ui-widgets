// The IDP platform calls a Flow `ProcessedDocument` needs: trace spans, ECS
// bucket reads and span Feedback. Written to be lifted into
// `@uipath/uipath-typescript` as is; until then it is copied, byte for byte,
// into every widget package that reads a `ProcessedDocument`
// (`scripts/check-idp-platform-copies.mjs` keeps the copies equal). Imports
// nothing outside this folder but `@uipath/uipath-typescript` and `fflate`.

/** The Feedback type a review is recorded under, one per station. */
export type FeedbackType = "idpExtraction" | "idpClassification";

export const IDP_EXTRACTION_FEEDBACK_TYPE: FeedbackType = "idpExtraction";
export const IDP_CLASSIFICATION_FEEDBACK_TYPE: FeedbackType =
  "idpClassification";

/** What a review is recorded against, and the folder every call is made in. */
export interface FeedbackAnchor {
  traceId: string;
  spanId: string;
  folderKey: string;
  feedbackType: FeedbackType;
}

/** An edit replaces the whole record, so an absent field is sent as `null`. */
export interface FeedbackWrite {
  isPositive: boolean;
  /** A serialized validated `ProcessedDocument`. */
  metadata?: string;
  comment?: string;
}

export interface FeedbackRecord {
  id: string;
  metadata?: string;
}

export interface TraceSpanAttachment {
  /** The storage bucket holding the file. */
  id: string;
  /** The path inside the bucket. */
  fileName: string;
}

/** The fields of a trace span the artifact resolver reads. */
export interface TraceSpan {
  id: string;
  spanType: string | null;
  /** Typed as an object by the SDK, but the service sends a JSON string. */
  attributes: unknown;
  attachments: TraceSpanAttachment[] | null;
}

export interface ArtifactRef {
  bucketId: string;
  fileName: string;
}

export interface DocumentArtifactRefs {
  /** The normalized PDF. */
  document: ArtifactRef;
  /** Gzipped. */
  dom: ArtifactRef;
  /** Gzipped. */
  text: ArtifactRef | null;
}

/** The Flow run a document was digitized in. */
export interface DigitizedDocumentContext {
  traceId: string;
  folderKey: string;
  /** Stamped on the run's `idpDigitization` span. */
  pipelineRunId: string;
}
