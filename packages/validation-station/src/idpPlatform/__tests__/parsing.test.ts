/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from "vitest";
import { parseDigitizedDocument } from "../dom";
import { DigitizedDocumentRefusal } from "../errors";
import { resolveDocumentArtifacts } from "../spans";

const digitizationSpan = (
  artifacts: unknown,
  attachments: unknown[] = [
    { id: "bucket-pdf", fileName: "doc-1/normalized.pdf" },
    { id: "bucket-dom", fileName: "doc-1/dom.json.gz" },
    { id: "bucket-text", fileName: "doc-1/text.txt.gz" },
  ],
  pipelineRunId = "run-1",
) => ({
  id: `span-d-${pipelineRunId}`,
  spanType: "idpDigitization",
  attributes: JSON.stringify({
    pipelineRunId,
    digitizationArtifacts: artifacts,
  }),
  attachments: attachments,
});

const fullArtifact = {
  documentId: "doc-1",
  normalizedPdfAttachmentId: "doc-1/normalized.pdf",
  domAttachmentId: "doc-1/dom.json.gz",
  textAttachmentId: "doc-1/text.txt.gz",
};

describe("resolveDocumentArtifacts", () => {
  // The run's other spans carry its id too, so the span type must decide.
  it("pairs each artifact path with the bucket its attachment names", () => {
    const spans = [
      {
        id: "span-e",
        spanType: "idpExtraction",
        attributes: JSON.stringify({ pipelineRunId: "run-1" }),
        attachments: [],
      },
      digitizationSpan([fullArtifact]),
    ] as any;

    expect(resolveDocumentArtifacts(spans, "run-1")).toEqual({
      document: { bucketId: "bucket-pdf", fileName: "doc-1/normalized.pdf" },
      dom: { bucketId: "bucket-dom", fileName: "doc-1/dom.json.gz" },
      text: { bucketId: "bucket-text", fileName: "doc-1/text.txt.gz" },
    });
  });

  // A Flow run that extracts several documents puts every extraction's
  // digitization on the one trace.
  it("picks the digitization of its own pipeline run from a shared trace", () => {
    const secondArtifact = {
      normalizedPdfAttachmentId: "doc-2/normalized.pdf",
      domAttachmentId: "doc-2/dom.json.gz",
    };
    const spans = [
      digitizationSpan([fullArtifact]),
      digitizationSpan(
        [secondArtifact],
        [
          { id: "bucket-pdf-2", fileName: "doc-2/normalized.pdf" },
          { id: "bucket-dom-2", fileName: "doc-2/dom.json.gz" },
        ],
        "run-2",
      ),
    ] as any;

    expect(resolveDocumentArtifacts(spans, "run-1").dom).toEqual({
      bucketId: "bucket-dom",
      fileName: "doc-1/dom.json.gz",
    });
    expect(resolveDocumentArtifacts(spans, "run-2")).toEqual({
      document: { bucketId: "bucket-pdf-2", fileName: "doc-2/normalized.pdf" },
      dom: { bucketId: "bucket-dom-2", fileName: "doc-2/dom.json.gz" },
      text: null,
    });
  });

  it("does not need the pipeline's own document id", () => {
    const spans = [
      digitizationSpan([{ ...fullArtifact, documentId: undefined }]),
    ] as any;

    expect(resolveDocumentArtifacts(spans, "run-1").dom).toEqual({
      bucketId: "bucket-dom",
      fileName: "doc-1/dom.json.gz",
    });
  });

  it("resolves without OCR text, which a document can be validated without", () => {
    const spans = [
      digitizationSpan([{ ...fullArtifact, textAttachmentId: undefined }]),
    ] as any;

    expect(resolveDocumentArtifacts(spans, "run-1").text).toBeNull();
  });

  // The service sends a JSON string, but the SDK types attributes as an object.
  it("reads attributes that arrive as an object as well as a string", () => {
    const span = digitizationSpan([fullArtifact]);
    const spans = [
      {
        ...span,
        attributes: {
          pipelineRunId: "run-1",
          digitizationArtifacts: [fullArtifact],
        },
      },
    ] as any;

    expect(resolveDocumentArtifacts(spans, "run-1").dom).toEqual({
      bucketId: "bucket-dom",
      fileName: "doc-1/dom.json.gz",
    });
  });

  it.each([
    [
      "no digitization span",
      [],
      "the trace carries no idpDigitization span for pipeline run run-1",
    ],
    [
      "only another run's digitization",
      [digitizationSpan([fullArtifact], undefined, "run-2")],
      "the trace carries no idpDigitization span for pipeline run run-1",
    ],
    [
      "a digitization stamped with no run",
      [
        {
          ...digitizationSpan([fullArtifact]),
          attributes: JSON.stringify({ digitizationArtifacts: [fullArtifact] }),
        },
      ],
      "the trace carries no idpDigitization span for pipeline run run-1",
    ],
    [
      "unreadable attributes",
      [{ ...digitizationSpan([]), attributes: "{not json" }],
      "the trace carries no idpDigitization span for pipeline run run-1",
    ],
    [
      "no artifacts",
      [digitizationSpan([])],
      "the idpDigitization span declares no digitizationArtifacts",
    ],
    [
      "several digitization spans for its run",
      [digitizationSpan([fullArtifact]), digitizationSpan([fullArtifact])],
      "the trace carries 2 idpDigitization spans for pipeline run run-1",
    ],
    [
      "several documents",
      [digitizationSpan([fullArtifact, fullArtifact])],
      "the pipeline run digitized 2 documents, and only one can be validated",
    ],
    [
      "no PDF attachment",
      [
        digitizationSpan(
          [fullArtifact],
          [{ id: "b", fileName: "doc-1/dom.json.gz" }],
        ),
      ],
      "the pipeline run produced no document artifact",
    ],
    [
      "no DOM attachment",
      [
        digitizationSpan(
          [fullArtifact],
          [{ id: "b", fileName: "doc-1/normalized.pdf" }],
        ),
      ],
      "the pipeline run produced no dom artifact",
    ],
  ])("refuses a trace with %s", (_name, spans, reason) => {
    expect(() => resolveDocumentArtifacts(spans as any, "run-1")).toThrow(
      reason,
    );
  });

  it("refuses with a bare reason each station words its own way", () => {
    let thrown: unknown;
    try {
      resolveDocumentArtifacts([], "run-1");
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(DigitizedDocumentRefusal);
    expect((thrown as DigitizedDocumentRefusal).reason).toBe(
      "the trace carries no idpDigitization span for pipeline run run-1",
    );
  });
});

describe("parseDigitizedDocument", () => {
  const camelCaseDom = {
    documentId: "doc-1",
    pages: [
      {
        size: [612, 792],
        sections: [
          { wordGroups: [{ words: [{ text: "Total", box: [1, 2, 3, 4] }] }] },
        ],
      },
    ],
    metadata: [{ key: "a", value: "b" }],
  };

  it("renames every key to PascalCase, leaving values alone", () => {
    expect(parseDigitizedDocument(JSON.stringify(camelCaseDom))).toEqual({
      DocumentId: "doc-1",
      Pages: [
        {
          Size: [612, 792],
          Sections: [
            { WordGroups: [{ Words: [{ Text: "Total", Box: [1, 2, 3, 4] }] }] },
          ],
        },
      ],
      Metadata: [{ Key: "a", Value: "b" }],
    });
  });

  it("passes an already PascalCase model through unchanged", () => {
    const pascal = parseDigitizedDocument(JSON.stringify(camelCaseDom));

    expect(parseDigitizedDocument(JSON.stringify(pascal))).toEqual(pascal);
  });

  it("refuses text that is not JSON", () => {
    expect(() => parseDigitizedDocument("{nope")).toThrow(
      "the resolved document object model could not be read",
    );
  });

  it("refuses a partial model the web component would trip over", () => {
    const partial = {
      pages: [{ size: [1, 1], sections: [{ wordGroups: [{}] }] }],
    };

    expect(() => parseDigitizedDocument(JSON.stringify(partial))).toThrow(
      "the resolved document object model is not a digitized document",
    );
  });
});
