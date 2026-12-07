import type { CsRepresentation } from "@uipath/du-classification-station-wc";
import { BucketService } from "@uipath/uipath-typescript/buckets";
import { useEffect, useRef, useState } from "react";
import { fetchBucketArtifacts, folderScope } from "./bucketArtifactsUtil.js";
import { selectPayload } from "./payloadSource.js";
import {
  fetchClassificationProcessedDocumentArtifacts,
  fetchClassificationProcessedDocumentViewerArtifacts,
} from "./processedDocument/artifacts.js";
import {
  type CsArtifactsSource,
  type CsDocumentArtifactsOf,
  type CsViewerArtifacts,
  type CsViewerArtifactsSource,
  TelemetryEvent,
  TelemetryStatus,
} from "./types.js";
import { trackTelemetry } from "./utils/telemetryUtils.js";

export interface ResolvedArtifacts<A extends CsViewerArtifacts> {
  artifacts: A | null;
  error: string | null;
  documentId: string | undefined;
}

/**
 * What the widget renders: the whole classification, or only the document
 * (the viewer — a Flow document then skips the review lookup).
 */
export type ArtifactsScope = "classification" | "viewer";

/**
 * Resolves the artifacts a widget needs, transparently handling the
 * pre-fetched and self-fetching modes described on {@link CsArtifactsSource}.
 * A bucket self-fetch always reads the whole file, so the viewer's source
 * resolves to full artifacts too; its type only promises what the viewer
 * takes.
 */
export function useResolvedArtifacts<R extends CsRepresentation = "du">(
  source: CsArtifactsSource<R>,
  scope?: "classification",
): ResolvedArtifacts<CsDocumentArtifactsOf<R>>;
export function useResolvedArtifacts(
  source: CsViewerArtifactsSource,
  scope: "viewer",
): ResolvedArtifacts<CsViewerArtifacts>;
export function useResolvedArtifacts(
  source: CsViewerArtifactsSource,
  scope: ArtifactsScope = "classification",
): ResolvedArtifacts<CsViewerArtifacts> {
  const { sdk, artifacts: provided, documentId } = source;
  const { data, processedDocument } = selectPayload(
    source.data,
    source.processedDocument,
  );
  // A Flow document's id is its pipeline run: one per document, where the
  // trace id is shared by every IDP node a Flow run executes.
  const resolvedDocumentId =
    documentId ??
    data?.DocumentId ??
    processedDocument?.metadata?.pipelineRunId;
  // The outcome is tagged with the document it belongs to, so another
  // document shows the loading state instead of the previous one while its
  // fetch is in flight. A Flow document's key also carries its span id, so two
  // payloads given the same explicit `documentId` still load apart.
  const outcomeKey = processedDocument
    ? `${resolvedDocumentId}|${processedDocument.metadata?.spanId}`
    : resolvedDocumentId;
  const [outcome, setOutcome] = useState<{
    key: string | undefined;
    artifacts: CsViewerArtifacts | null;
    error: string | null;
  } | null>(null);
  const hasFolder = !!data && !!folderScope(data);
  // Fetch only when the caller did not supply artifacts and a full context is
  // present (the missing-folder case is surfaced at render).
  const shouldFetch =
    !provided && !!sdk && (data ? hasFolder : !!processedDocument);

  // Keep the latest sdk reachable so each fetch uses the current instance
  // (token refresh / tenant switch) without making sdk identity a trigger.
  const sdkRef = useRef(sdk);
  useEffect(() => {
    sdkRef.current = sdk;
  }, [sdk]);

  useEffect(() => {
    if (!shouldFetch) return;

    let cancelled = false;
    const pending: Promise<CsViewerArtifacts> = data
      ? fetchBucketArtifacts(new BucketService(sdkRef.current!), data)
      : scope === "viewer"
        ? fetchClassificationProcessedDocumentViewerArtifacts(
            sdkRef.current!,
            processedDocument!,
          )
        : fetchClassificationProcessedDocumentArtifacts(
            sdkRef.current!,
            processedDocument!,
          );

    pending
      .then((artifacts) => {
        if (cancelled) return;
        setOutcome({ key: outcomeKey, artifacts, error: null });
        trackTelemetry(TelemetryEvent.Load, TelemetryStatus.Success);
      })
      .catch((er: unknown) => {
        if (cancelled) return;
        const message = er instanceof Error ? er.message : String(er);
        setOutcome({ key: outcomeKey, artifacts: null, error: message });
        trackTelemetry(TelemetryEvent.Load, TelemetryStatus.Error, {
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
    // Keyed on payload identity: the fetch reads the bucket PATH fields off
    // `data` (the trace ids off `processedDocument`), not just the document
    // id, so a new payload with the same id must refetch. Callers pass a
    // stable reference (React state).
  }, [shouldFetch, data, processedDocument, outcomeKey, scope]);

  if (provided) {
    return { artifacts: provided, error: null, documentId: resolvedDocumentId };
  }

  if (!sdk || !(data || processedDocument)) {
    return {
      artifacts: null,
      error:
        "No data source provided. Pass `artifacts` (pre-fetched), or `sdk` + `data` or `sdk` + `processedDocument` (to fetch).",
      documentId: resolvedDocumentId,
    };
  }

  if (data && !hasFolder) {
    return {
      artifacts: null,
      error:
        "CsContentValidationData must carry FolderId or FolderKey (the storage bucket's folder).",
      documentId: resolvedDocumentId,
    };
  }

  const current = outcome?.key === outcomeKey ? outcome : null;
  return {
    artifacts: current?.artifacts ?? null,
    error: current?.error ?? null,
    documentId: resolvedDocumentId,
  };
}
