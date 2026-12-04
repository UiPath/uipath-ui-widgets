/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { gzipSync, strToU8 } from "fflate";

// The fetch and save functions are what the widgets and hosts share; the HTTP
// underneath is covered once, in idpPlatform/__tests__/platformClient.test.ts.
const client = {
  getSpans: vi.fn(),
  getEcsReadUri: vi.fn(),
  readBytes: vi.fn(),
  findFeedback: vi.fn(),
  createFeedback: vi.fn(),
  editFeedback: vi.fn(),
};

vi.mock("../idpPlatform/platformClient", () => ({
  createPlatformClient: () => client,
}));

import { PlatformCallError } from "../idpPlatform/errors";
import {
  fetchClassificationProcessedDocumentArtifacts,
  fetchClassificationProcessedDocumentViewerArtifacts,
} from "../processedDocument/artifacts";
import {
  reportClassificationProcessedDocumentException,
  saveClassificationProcessedDocumentAsDraft,
  submitClassificationProcessedDocument,
} from "../processedDocument/save";

const sdk = { id: "sdk" } as any;
const ids = { traceId: "trace-1", spanId: "span-1", folderKey: "folder-1" };
const anchor = { ...ids, feedbackType: "idpClassification" as const };

const taxonomy = {
  type: "object",
  properties: {
    segments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          documentTypeName: {
            anyOf: [
              { type: "string", enum: ["Invoice"] },
              { type: "string", enum: ["Receipt"] },
            ],
          },
          pageRange: { type: "string" },
        },
        required: ["documentTypeName"],
        additionalProperties: false,
      },
    },
  },
  required: ["segments"],
  additionalProperties: false,
};
const payloadResult = {
  output: { segments: [{ documentTypeName: "Invoice", pageRange: "1-2" }] },
  attribution: {
    "/segments/0/documentTypeName": { confidence: 0.7, sources: [] },
  },
};
const reviewed = {
  output: {
    segments: [
      { documentTypeName: "Invoice", pageRange: "1" },
      { documentTypeName: "Receipt", pageRange: "2" },
    ],
  },
  attribution: {
    "/segments/0/documentTypeName": { confidence: 1, sources: [] },
    "/segments/1/documentTypeName": { confidence: 1, sources: [] },
  },
};
const makeProcessedDocument = (overrides: Record<string, any> = {}) =>
  ({
    version: "1.0",
    type: "Classification",
    taxonomy,
    result: payloadResult,
    metadata: { pipelineRunId: "run-1", ...ids },
    ...overrides,
  }) as any;

const dom = {
  pages: [
    {
      size: [1, 1],
      sections: [{ wordGroups: [{ words: [{ box: [0, 0, 1, 1] }] }] }],
    },
  ],
};
const toBuffer = (bytes: Uint8Array): ArrayBuffer =>
  new Uint8Array(bytes).buffer as ArrayBuffer;

const spans = [
  {
    id: "span-d",
    spanType: "idpDigitization",
    attributes: JSON.stringify({
      pipelineRunId: "run-1",
      digitizationArtifacts: [
        {
          documentId: "doc-1",
          normalizedPdfAttachmentId: "doc.pdf",
          domAttachmentId: "dom.json.gz",
          textAttachmentId: "text.txt.gz",
        },
      ],
    }),
    attachments: [
      { id: "b-pdf", fileName: "doc.pdf" },
      { id: "b-dom", fileName: "dom.json.gz" },
      { id: "b-text", fileName: "text.txt.gz" },
    ],
  },
];
const contentByUri: Record<string, ArrayBuffer> = {
  "uri:doc.pdf": toBuffer(new Uint8Array([0x25, 0x50, 0x44, 0x46])),
  "uri:dom.json.gz": toBuffer(gzipSync(strToU8(JSON.stringify(dom)))),
  "uri:text.txt.gz": toBuffer(gzipSync(strToU8("Invoice total 1"))),
};
const document = {
  dom: {
    Pages: [
      {
        Size: [1, 1],
        Sections: [{ WordGroups: [{ Words: [{ Box: [0, 0, 1, 1] }] }] }],
      },
    ],
  },
  text: "Invoice total 1",
  original: `data:application/pdf;base64,${btoa("%PDF")}`,
  customizationInfo: { FeatureCustomization: null },
};

const recordOf = (result: unknown, draft: boolean) =>
  JSON.stringify({
    ...makeProcessedDocument(),
    result,
    metadata: { pipelineRunId: "run-1", ...ids, hitl: { draft } },
  });

const submitRequest = (classification: unknown = reviewed) =>
  ({
    documentId: "run-1",
    classification,
    automaticClassificationResults: null,
  }) as any;

beforeEach(() => {
  vi.clearAllMocks();
  client.getSpans.mockResolvedValue(spans);
  client.getEcsReadUri.mockImplementation(
    async (ref: { fileName: string }) => `uri:${ref.fileName}`,
  );
  client.readBytes.mockImplementation(async (uri: string) => contentByUri[uri]);
  client.findFeedback.mockResolvedValue(null);
  client.createFeedback.mockResolvedValue("fb-new");
  client.editFeedback.mockResolvedValue("fb-1");
});

describe("fetchClassificationProcessedDocumentArtifacts", () => {
  it("returns the payload's taxonomy and result and the document its run digitized", async () => {
    const artifacts = await fetchClassificationProcessedDocumentArtifacts(
      sdk,
      makeProcessedDocument(),
    );

    expect(client.getSpans).toHaveBeenCalledWith("trace-1");
    expect(client.findFeedback).toHaveBeenCalledWith(anchor);
    expect(artifacts).toEqual({
      docTypes: taxonomy,
      classificationResults: payloadResult,
      ...document,
    });
  });

  it.each([[true], [false]])(
    "opens on the classification last saved against the span (draft: %s)",
    async (draft) => {
      client.findFeedback.mockResolvedValue({
        id: "fb-1",
        metadata: recordOf(reviewed, draft),
      });

      const artifacts = await fetchClassificationProcessedDocumentArtifacts(
        sdk,
        makeProcessedDocument(),
      );

      expect(artifacts.classificationResults).toEqual(reviewed);
    },
  );

  it.each([
    ["an exception record", { id: "fb-1", metadata: undefined }],
    ["unparseable metadata", { id: "fb-1", metadata: "{not json" }],
    [
      "an extraction review",
      {
        id: "fb-1",
        metadata: recordOf({ output: { Total: 1 }, attribution: {} }, true),
      },
    ],
  ])("opens on the payload's result over %s", async (_, record) => {
    client.findFeedback.mockResolvedValue(record);

    const artifacts = await fetchClassificationProcessedDocumentArtifacts(
      sdk,
      makeProcessedDocument(),
    );

    expect(artifacts.classificationResults).toEqual(payloadResult);
  });

  it("fails the load when the review lookup fails, rather than open on the payload", async () => {
    client.findFeedback.mockRejectedValue(
      new PlatformCallError("Finding the review", 500, "boom"),
    );

    await expect(
      fetchClassificationProcessedDocumentArtifacts(
        sdk,
        makeProcessedDocument(),
      ),
    ).rejects.toThrow("Finding the review failed with status 500");
  });

  it("words the trace's refusal as the station's own", async () => {
    client.getSpans.mockResolvedValue([]);

    await expect(
      fetchClassificationProcessedDocumentArtifacts(
        sdk,
        makeProcessedDocument(),
      ),
    ).rejects.toThrow(
      "Cannot classify this ProcessedDocument: the trace carries no idpDigitization span for pipeline run run-1.",
    );
  });

  it("refuses an invalid payload before any call", async () => {
    await expect(
      fetchClassificationProcessedDocumentArtifacts(
        sdk,
        makeProcessedDocument({ type: "Extraction" }),
      ),
    ).rejects.toThrow(
      "Cannot classify this ProcessedDocument: type is not Classification.",
    );
    expect(client.getSpans).not.toHaveBeenCalled();
    expect(client.findFeedback).not.toHaveBeenCalled();
  });

  it("shares a load in flight for the same sdk and payload, and only while in flight", async () => {
    const pd = makeProcessedDocument();

    const first = fetchClassificationProcessedDocumentArtifacts(sdk, pd);
    const second = fetchClassificationProcessedDocumentArtifacts(sdk, pd);
    expect(second).toBe(first);
    await first;
    await fetchClassificationProcessedDocumentArtifacts(sdk, pd);

    expect(client.findFeedback).toHaveBeenCalledTimes(2);
  });
});

describe("fetchClassificationProcessedDocumentViewerArtifacts", () => {
  it("reads the document only, without the review lookup", async () => {
    const artifacts = await fetchClassificationProcessedDocumentViewerArtifacts(
      sdk,
      makeProcessedDocument(),
    );

    expect(artifacts).toEqual(document);
    expect(client.findFeedback).not.toHaveBeenCalled();
  });

  it("needs only the run's metadata, not a classification", async () => {
    const artifacts = await fetchClassificationProcessedDocumentViewerArtifacts(
      sdk,
      makeProcessedDocument({ type: "Extraction", result: {}, taxonomy: {} }),
    );

    expect(artifacts.dom).toEqual(document.dom);
  });

  it("refuses a payload without a pipeline run", async () => {
    await expect(
      fetchClassificationProcessedDocumentViewerArtifacts(
        sdk,
        makeProcessedDocument({ metadata: { ...ids, pipelineRunId: "" } }),
      ),
    ).rejects.toThrow(
      "Cannot classify this ProcessedDocument: metadata.pipelineRunId is empty.",
    );
  });
});

describe("submitClassificationProcessedDocument", () => {
  it("creates a positive record holding the validated document, and returns it", async () => {
    const pd = makeProcessedDocument();

    const result = await submitClassificationProcessedDocument(
      sdk,
      pd,
      submitRequest(),
    );

    const validated = {
      ...pd,
      result: reviewed,
      metadata: { ...pd.metadata, hitl: { draft: false } },
    };
    expect(result).toEqual({ success: true, processedDocument: validated });
    expect(client.createFeedback).toHaveBeenCalledWith(anchor, {
      isPositive: true,
      metadata: JSON.stringify(validated),
    });
    expect(client.editFeedback).not.toHaveBeenCalled();
  });

  it("edits the span's newest record when there is one", async () => {
    client.findFeedback.mockResolvedValue({ id: "fb-1", metadata: "{}" });

    await submitClassificationProcessedDocument(
      sdk,
      makeProcessedDocument(),
      submitRequest(),
    );

    expect(client.editFeedback).toHaveBeenCalledWith(
      anchor,
      "fb-1",
      expect.objectContaining({ isPositive: true }),
    );
    expect(client.createFeedback).not.toHaveBeenCalled();
  });

  it("still hands over the validated document when the write fails", async () => {
    client.createFeedback.mockRejectedValue(
      new PlatformCallError("Creating the review", 400, "metadata is too long"),
    );

    const result = await submitClassificationProcessedDocument(
      sdk,
      makeProcessedDocument(),
      submitRequest(),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe(
      "Creating the review failed with status 400: metadata is too long",
    );
    expect(result.processedDocument?.result).toEqual(reviewed);
  });

  it("refuses an invalid payload without a document or a write", async () => {
    const result = await submitClassificationProcessedDocument(
      sdk,
      makeProcessedDocument({
        metadata: { ...ids, spanId: "", pipelineRunId: "run-1" },
      }),
      submitRequest(),
    );

    expect(result).toEqual({
      success: false,
      error:
        "Cannot classify this ProcessedDocument: metadata.spanId is empty.",
    });
    expect(client.findFeedback).not.toHaveBeenCalled();
  });

  it("refuses a DU classification", async () => {
    const result = await submitClassificationProcessedDocument(
      sdk,
      makeProcessedDocument(),
      submitRequest({ ClassificationResults: [] }),
    );

    expect(result.success).toBe(false);
    expect(result.processedDocument).toBeUndefined();
    expect(client.createFeedback).not.toHaveBeenCalled();
  });
});

describe("saveClassificationProcessedDocumentAsDraft", () => {
  it("writes the same record flagged as a draft", async () => {
    const pd = makeProcessedDocument();

    const result = await saveClassificationProcessedDocumentAsDraft(sdk, pd, {
      documentId: "run-1",
      classification: reviewed,
    } as any);

    expect(result).toEqual({ success: true });
    expect(client.createFeedback).toHaveBeenCalledWith(anchor, {
      isPositive: true,
      metadata: JSON.stringify({
        ...pd,
        result: reviewed,
        metadata: { ...pd.metadata, hitl: { draft: true } },
      }),
    });
  });

  it("runs saves for one span one at a time, so two quick saves edit one record", async () => {
    const pd = makeProcessedDocument();
    let records = 0;
    client.findFeedback.mockImplementation(async () =>
      records ? { id: "fb-new" } : null,
    );
    client.createFeedback.mockImplementation(async () => {
      records += 1;
      return "fb-new";
    });
    const draft = { documentId: "run-1", classification: reviewed } as any;

    await Promise.all([
      saveClassificationProcessedDocumentAsDraft(sdk, pd, draft),
      saveClassificationProcessedDocumentAsDraft(sdk, pd, draft),
    ]);

    expect(client.createFeedback).toHaveBeenCalledTimes(1);
    expect(client.editFeedback).toHaveBeenCalledTimes(1);
  });
});

describe("reportClassificationProcessedDocumentException", () => {
  it("writes a negative record carrying the reason", async () => {
    const result = await reportClassificationProcessedDocumentException(
      sdk,
      makeProcessedDocument(),
      {
        documentId: "run-1",
        exceptionReport: { DocumentId: "run-1", Reason: "Unreadable" },
      },
    );

    expect(result).toEqual({ success: true });
    expect(client.createFeedback).toHaveBeenCalledWith(anchor, {
      isPositive: false,
      comment: "Unreadable",
    });
  });
});
