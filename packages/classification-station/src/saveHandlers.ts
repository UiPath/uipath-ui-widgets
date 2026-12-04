import type {
  CsRepresentation,
  ICsSaveExceptionReportRequest,
} from "@uipath/du-classification-station-wc";
import type { CsContentValidationData } from "@uipath/du-utils";
import type { UiPath } from "@uipath/uipath-typescript/core";
import { folderScope } from "./bucketArtifactsUtil.js";
import { selectPayload } from "./payloadSource.js";
import {
  reportClassificationProcessedDocumentException,
  saveClassificationProcessedDocumentAsDraft,
  submitClassificationProcessedDocument,
} from "./processedDocument/save.js";
import type { ProcessedDocument } from "./processedDocument/types.js";
import {
  type SaveClassificationResult,
  saveClassificationAsDraft,
  submitClassification,
} from "./saveClassificationUtil.js";
import {
  type CsSaveCallbacks,
  type CsSaveClassificationAsDraftRequest,
  type CsSaveClassificationRequest,
  TelemetryEvent,
  TelemetryStatus,
} from "./types.js";
import { trackTelemetry } from "./utils/telemetryUtils.js";

interface Persistence {
  submit: (
    request: CsSaveClassificationRequest<CsRepresentation>,
  ) => Promise<SaveClassificationResult>;
  saveAsDraft: (
    request: CsSaveClassificationAsDraftRequest<CsRepresentation>,
  ) => Promise<SaveClassificationResult>;
  /** Only a Flow document records an exception. */
  reportException?: (
    request: ICsSaveExceptionReportRequest,
  ) => Promise<SaveClassificationResult>;
}

// The element saves in the representation it was given, so a bucket payload's
// requests are DU and a Flow document's are IXP: the casts restate that.
function resolvePersistence(
  sdk: UiPath | undefined,
  dataProp: CsContentValidationData | undefined,
  processedDocumentProp: ProcessedDocument | undefined,
): Persistence | null {
  if (!sdk) return null;
  const { data, processedDocument } = selectPayload(
    dataProp,
    processedDocumentProp,
  );
  if (data) {
    return folderScope(data)
      ? {
          submit: (request) =>
            submitClassification(
              sdk,
              data,
              request as CsSaveClassificationRequest<"du">,
            ),
          saveAsDraft: (request) =>
            saveClassificationAsDraft(
              sdk,
              data,
              request as CsSaveClassificationAsDraftRequest<"du">,
            ),
        }
      : null;
  }
  if (processedDocument) {
    return {
      submit: (request) =>
        submitClassificationProcessedDocument(
          sdk,
          processedDocument,
          request as CsSaveClassificationRequest<"ixp">,
        ),
      saveAsDraft: (request) =>
        saveClassificationProcessedDocumentAsDraft(
          sdk,
          processedDocument,
          request as CsSaveClassificationAsDraftRequest<"ixp">,
        ),
      reportException: (request) =>
        reportClassificationProcessedDocumentException(
          sdk,
          processedDocument,
          request,
        ),
    };
  }
  return null;
}

/**
 * Builds the save/draft/exception listeners: each persists when it can, tracks
 * the flow once, and emits the request with the outcome attached only when it
 * was the one that saved.
 */
export function createSaveHandlers<R extends CsRepresentation = "du">(
  {
    sdk,
    data,
    processedDocument,
  }: {
    sdk?: UiPath;
    data?: CsContentValidationData;
    processedDocument?: ProcessedDocument;
  },
  { onSubmit, onSaveAsDraft, onReportException }: CsSaveCallbacks<R>,
) {
  const persistence = resolvePersistence(sdk, data, processedDocument);

  return {
    handleSubmit: (request: CsSaveClassificationRequest<R>) => {
      if (!persistence) {
        // No outcome to wait for, so the event records the attempt.
        trackTelemetry(TelemetryEvent.Submit, TelemetryStatus.Success);
        onSubmit?.(request);
        return;
      }
      persistence.submit(request).then((result) => {
        trackTelemetry(
          TelemetryEvent.Submit,
          result.success ? TelemetryStatus.Success : TelemetryStatus.Error,
        );
        onSubmit?.(request, result);
      });
    },

    handleSaveAsDraft: (request: CsSaveClassificationAsDraftRequest<R>) => {
      if (!persistence) {
        onSaveAsDraft?.(request);
        return;
      }
      persistence
        .saveAsDraft(request)
        .then((result) => onSaveAsDraft?.(request, result));
    },

    handleException: (request: ICsSaveExceptionReportRequest) => {
      if (!persistence?.reportException) {
        trackTelemetry(
          TelemetryEvent.ExceptionRequest,
          TelemetryStatus.Success,
        );
        onReportException?.(request);
        return;
      }
      persistence.reportException(request).then((result) => {
        trackTelemetry(
          TelemetryEvent.ExceptionRequest,
          result.success ? TelemetryStatus.Success : TelemetryStatus.Error,
        );
        onReportException?.(request, result);
      });
    },
  };
}
