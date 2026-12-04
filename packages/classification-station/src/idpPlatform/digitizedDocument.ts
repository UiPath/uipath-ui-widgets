import type { UiPath } from "@uipath/uipath-typescript/core";
import type { DuFramework } from "@uipath/uipath-typescript/document-understanding";
import { gunzipSync, strFromU8 } from "fflate";
import { parseDigitizedDocument } from "./dom.js";
import { type PlatformClient, createPlatformClient } from "./platformClient.js";
import { resolveDocumentArtifacts } from "./spans.js";
import type {
  ArtifactRef,
  DigitizedDocumentContext,
  TraceSpan,
} from "./types.js";
import { ofKey, shareWhilePending, toBase64 } from "./util.js";

// The viewer takes a data URI; the artifact is bare bytes.
const PDF_DATA_URI_PREFIX = "data:application/pdf;base64,";

// The pipeline's DOM and OCR text are raw gzip streams, not ZIP archives.
const gunzipToText = (data: ArrayBuffer): string =>
  strFromU8(gunzipSync(new Uint8Array(data)));

/** A digitized document, ready for the stations' viewers. */
export interface DigitizedDocument {
  /** The normalized PDF, as a base64 data URI. */
  original: string;
  /** The document object model, PascalCase. */
  dom: DuFramework.DocumentEntity;
  /** The OCR text; `""` when the run produced none or it is unreadable. */
  text: string;
}

// Trace reads under way, by SDK and trace. The documents of one Flow run share
// a trace, and a host showing several of them at once would otherwise read the
// whole trace once per document. Dropped once settled.
const spansInFlight = new WeakMap<UiPath, Map<string, Promise<TraceSpan[]>>>();

const spansOf = (
  sdk: UiPath,
  client: PlatformClient,
  traceId: string,
): Promise<TraceSpan[]> =>
  shareWhilePending(
    ofKey(spansInFlight, sdk, () => new Map()),
    traceId,
    () => client.getSpans(traceId),
  );

/**
 * Reads the document a Flow run digitized: finds the run's `idpDigitization`
 * span on the trace, then reads its PDF, DOM and OCR text from the buckets its
 * attachments name.
 *
 * @throws {DigitizedDocumentRefusal} if the trace does not describe exactly one
 * digitized document for the run, or its DOM is not a digitized document.
 * @throws {PlatformCallError} if a platform call fails.
 */
export async function fetchDigitizedDocument(
  sdk: UiPath,
  context: DigitizedDocumentContext,
): Promise<DigitizedDocument> {
  const client = createPlatformClient(sdk);
  const refs = resolveDocumentArtifacts(
    await spansOf(sdk, client, context.traceId),
    context.pipelineRunId,
  );
  const read = async (ref: ArtifactRef) =>
    client.readBytes(await client.getEcsReadUri(ref, context));

  const [original, dom, text] = await Promise.all([
    read(refs.document).then((bytes) => PDF_DATA_URI_PREFIX + toBase64(bytes)),
    read(refs.dom).then((bytes) => parseDigitizedDocument(gunzipToText(bytes))),
    // Optional, so an unreadable one opens the document without it.
    refs.text ? read(refs.text).then(gunzipToText, () => "") : "",
  ]);
  return { original, dom, text };
}
