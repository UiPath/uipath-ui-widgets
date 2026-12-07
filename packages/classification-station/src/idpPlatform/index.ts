export {
  type DigitizedDocument,
  fetchDigitizedDocument,
} from "./digitizedDocument.js";
export { parseDigitizedDocument } from "./dom.js";
export {
  DigitizedDocumentRefusal,
  describeForHost,
  PlatformCallError,
} from "./errors.js";
export { recordFeedback } from "./feedback.js";
export { type PlatformClient, createPlatformClient } from "./platformClient.js";
export { resolveDocumentArtifacts } from "./spans.js";
export {
  type ArtifactRef,
  type DigitizedDocumentContext,
  type DocumentArtifactRefs,
  type FeedbackAnchor,
  type FeedbackRecord,
  type FeedbackType,
  type FeedbackWrite,
  IDP_CLASSIFICATION_FEEDBACK_TYPE,
  IDP_EXTRACTION_FEEDBACK_TYPE,
  type TraceSpan,
  type TraceSpanAttachment,
} from "./types.js";
export { ofKey, shareWhilePending } from "./util.js";
