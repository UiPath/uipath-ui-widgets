/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from "vitest";
import {
  isIXPClassificationResult,
  isIXPClassificationTaxonomy,
  validateClassificationProcessedDocument,
} from "../processedDocument/payload";
import {
  parseClassificationReview,
  toValidatedClassificationProcessedDocument,
} from "../processedDocument/review";

const taxonomy = {
  type: "object",
  properties: {
    segments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          documentTypeName: { anyOf: [{ type: "string", enum: ["Invoice"] }] },
          pageRange: { type: "string" },
        },
      },
    },
  },
};
const result = {
  output: { segments: [{ documentTypeName: "Invoice" }] },
  attribution: {},
};
const metadata = {
  pipelineRunId: "run-1",
  traceId: "trace-1",
  spanId: "span-1",
  folderKey: "folder-1",
};
const pd = (overrides: Record<string, any> = {}) =>
  ({
    version: "1.0",
    type: "Classification",
    taxonomy,
    result,
    metadata,
    ...overrides,
  }) as any;

describe("validateClassificationProcessedDocument", () => {
  it("returns the taxonomy, the result, the classification anchor and the run", () => {
    expect(validateClassificationProcessedDocument(pd())).toEqual({
      taxonomy,
      classification: result,
      anchor: {
        traceId: "trace-1",
        spanId: "span-1",
        folderKey: "folder-1",
        feedbackType: "idpClassification",
      },
      context: {
        traceId: "trace-1",
        folderKey: "folder-1",
        pipelineRunId: "run-1",
      },
    });
  });

  it.each([
    ["type is not Classification", { type: "Extraction" }],
    [
      "taxonomy lists no documentTypeName options",
      { taxonomy: { properties: { Invoice: {} } } },
    ],
    [
      "taxonomy lists no documentTypeName options",
      {
        taxonomy: {
          properties: {
            segments: {
              items: { properties: { documentTypeName: { anyOf: [] } } },
            },
          },
        },
      },
    ],
    [
      "result is not an IXP classification (output.segments + attribution)",
      { result: { output: { Invoice: {} }, attribution: {} } },
    ],
    [
      "result is not an IXP classification (output.segments + attribution)",
      {
        result: { output: { segments: [{ pageRange: "1" }] }, attribution: {} },
      },
    ],
    [
      "result is not an IXP classification (output.segments + attribution)",
      { result: { output: { segments: [] } } },
    ],
    ["metadata.traceId is empty", { metadata: { ...metadata, traceId: "" } }],
    ["metadata.spanId is empty", { metadata: { ...metadata, spanId: "" } }],
    [
      "metadata.folderKey is empty",
      { metadata: { ...metadata, folderKey: "" } },
    ],
    [
      "metadata.pipelineRunId is empty",
      { metadata: { ...metadata, pipelineRunId: "" } },
    ],
  ])("refuses when %s", (reason, overrides) => {
    expect(() =>
      validateClassificationProcessedDocument(pd(overrides)),
    ).toThrow(`Cannot classify this ProcessedDocument: ${reason}.`);
  });
});

describe("the IXP guards", () => {
  it("accepts an empty attribution and segments without a page range", () => {
    expect(isIXPClassificationResult(result)).toBe(true);
  });

  it("tells a DU classification from an IXP one", () => {
    expect(isIXPClassificationResult({ ClassificationResults: [] })).toBe(
      false,
    );
    expect(isIXPClassificationTaxonomy([{ DocumentTypeId: "x" }])).toBe(false);
  });
});

describe("toValidatedClassificationProcessedDocument", () => {
  it("replaces the result and stamps the review state", () => {
    expect(
      toValidatedClassificationProcessedDocument(pd(), result, true),
    ).toEqual({
      ...pd(),
      result,
      metadata: { ...metadata, hitl: { draft: true } },
    });
  });

  it("throws on anything but an IXP classification", () => {
    expect(() =>
      toValidatedClassificationProcessedDocument(
        pd(),
        { ClassificationResults: [] },
        false,
      ),
    ).toThrow("classification is not an IXP classification");
  });
});

describe("parseClassificationReview", () => {
  it("reads the result of a validated classification document", () => {
    expect(
      parseClassificationReview(
        JSON.stringify({
          ...pd(),
          metadata: { ...metadata, hitl: { draft: true } },
        }),
      ),
    ).toEqual(result);
  });

  it.each([
    ["unparseable JSON", "{"],
    ["not a ProcessedDocument", JSON.stringify({ draft: true, result })],
    ["an extraction", JSON.stringify(pd({ type: "Extraction" }))],
    [
      "a non-IXP result",
      JSON.stringify(pd({ result: { ClassificationResults: [] } })),
    ],
  ])("returns null for %s", (_, metadataText) => {
    expect(parseClassificationReview(metadataText)).toBeNull();
  });
});
