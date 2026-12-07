import type { CsContentValidationData } from "@uipath/du-utils";
import type { ProcessedDocument } from "./processedDocument/types.js";

/** The one payload a widget loads from and saves to. */
export type SelectedPayload =
  | { data: CsContentValidationData; processedDocument?: undefined }
  | { data?: undefined; processedDocument: ProcessedDocument }
  | { data?: undefined; processedDocument?: undefined };

/**
 * `data` wins when both payloads are set. Loading and saving both resolve
 * through here so they cannot disagree on the source.
 */
export function selectPayload(
  data: CsContentValidationData | undefined,
  processedDocument: ProcessedDocument | undefined,
): SelectedPayload {
  if (data) return { data };
  if (processedDocument) return { processedDocument };
  return {};
}
