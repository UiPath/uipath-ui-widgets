/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from "vitest";
import { validateProcessedDocument } from "../processedDocument/payload";
import {
  parseReview,
  toValidatedProcessedDocument,
} from "../processedDocument/review";

const makeProcessedDocument = (overrides: Record<string, any> = {}) =>
  ({
    version: "1.0",
    type: "Extraction",
    taxonomy: { type: "object", properties: { Invoice: {} }, $defs: {} },
    result: { output: { Invoice: [] }, attribution: {} },
    metadata: {
      pipelineRunId: "run-1",
      traceId: "trace-1",
      spanId: "span-1",
      folderKey: "folder-1",
    },
    ...overrides,
  }) as any;

describe("validateProcessedDocument", () => {
  it("unwraps an extraction into its taxonomy, result, span anchor and run", () => {
    const pd = makeProcessedDocument();

    expect(validateProcessedDocument(pd)).toEqual({
      taxonomy: pd.taxonomy,
      extraction: pd.result,
      anchor: {
        traceId: "trace-1",
        spanId: "span-1",
        folderKey: "folder-1",
        feedbackType: "idpExtraction",
      },
      pipelineRunId: "run-1",
    });
  });

  it.each([
    [{ type: "Classification" }, "type is not Extraction"],
    [
      { taxonomy: { Fields: [] } },
      "taxonomy declares neither properties nor $defs",
    ],
    [{ taxonomy: null }, "taxonomy declares neither properties nor $defs"],
    [
      { result: { ResultsDocument: {} } },
      "result declares neither output nor attribution",
    ],
    [{ metadata: undefined }, "metadata.traceId is empty"],
    [
      { metadata: { traceId: "t", spanId: "", folderKey: "f" } },
      "metadata.spanId is empty",
    ],
    [
      { metadata: { traceId: "t", spanId: "s", folderKey: "" } },
      "metadata.folderKey is empty",
    ],
    [
      {
        metadata: {
          traceId: "t",
          spanId: "s",
          folderKey: "f",
          pipelineRunId: "",
        },
      },
      "metadata.pipelineRunId is empty",
    ],
    [
      { metadata: { traceId: "t", spanId: "s", folderKey: "f" } },
      "metadata.pipelineRunId is empty",
    ],
  ])("refuses %j, naming the missing piece", (overrides, reason) => {
    expect(() =>
      validateProcessedDocument(makeProcessedDocument(overrides)),
    ).toThrow(`Cannot validate this ProcessedDocument: ${reason}.`);
  });
});

describe("parseReview", () => {
  const extraction = { output: { a: 1 }, attribution: {} };
  const recordOf = (result: unknown, draft = true) =>
    JSON.stringify({
      ...makeProcessedDocument({ result }),
      metadata: { ...makeProcessedDocument().metadata, hitl: { draft } },
    });

  it.each([[true], [false]])(
    "returns the result of a recorded ProcessedDocument (draft: %s)",
    (draft) => {
      expect(parseReview(recordOf(extraction, draft))).toEqual(extraction);
    },
  );

  it("keeps a draft's confirmations, so the draft reopens with them", () => {
    const reviewed = { ...extraction, confirmations: ["/a"] };
    const record = toValidatedProcessedDocument(
      makeProcessedDocument(),
      reviewed,
      true,
    );
    expect(parseReview(JSON.stringify(record))).toEqual(reviewed);
  });

  it("drops confirmations that are not a list of pointers", () => {
    expect(
      parseReview(recordOf({ ...extraction, confirmations: [1, "/a"] })),
    ).toEqual(extraction);
  });

  it.each([
    ["unparseable metadata", "{nope"],
    ["a bare extraction, not a document", JSON.stringify(extraction)],
    [
      "the retired { draft, extraction } envelope",
      JSON.stringify({ draft: true, extraction }),
    ],
    [
      "a document without metadata",
      JSON.stringify({ result: extraction, taxonomy: {} }),
    ],
    [
      "a document holding a UiPath extraction result",
      recordOf({ ResultsDocument: {} }),
    ],
    ["a non-object", "42"],
  ])("returns null for %s", (_name, metadata) => {
    expect(parseReview(metadata)).toBeNull();
  });
});

describe("toValidatedProcessedDocument", () => {
  const result = { output: { Invoice: [] }, attribution: {} };

  it("replaces the result and marks the review state, keeping the rest", () => {
    const pd = makeProcessedDocument();
    expect(toValidatedProcessedDocument(pd, result, true)).toEqual({
      ...pd,
      result,
      metadata: { ...pd.metadata, hitl: { draft: true } },
    });
    // The payload itself is left alone.
    expect(pd.metadata).not.toHaveProperty("hitl");
  });

  it("drops confirmations from a submit", () => {
    const doc = toValidatedProcessedDocument(
      makeProcessedDocument(),
      { ...result, confirmations: ["/a"] },
      false,
    );
    expect(doc.result).toEqual(result);
    expect(doc.metadata.hitl).toEqual({ draft: false });
  });

  it("refuses a result that is not an IXP extraction", () => {
    expect(() =>
      toValidatedProcessedDocument(
        makeProcessedDocument(),
        { ResultsDocument: {} },
        false,
      ),
    ).toThrow("not an IXP extraction");
  });
});
