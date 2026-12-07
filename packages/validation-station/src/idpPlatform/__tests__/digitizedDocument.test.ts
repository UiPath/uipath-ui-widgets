/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { gzipSync, strToU8 } from "fflate";

const client = {
  getSpans: vi.fn(),
  getEcsReadUri: vi.fn(),
  readBytes: vi.fn(),
};

vi.mock("../platformClient", () => ({
  createPlatformClient: () => client,
}));

import { fetchDigitizedDocument } from "../digitizedDocument";
import { DigitizedDocumentRefusal } from "../errors";

const context = {
  traceId: "trace-1",
  folderKey: "folder-1",
  pipelineRunId: "run-1",
};

const toBuffer = (bytes: Uint8Array): ArrayBuffer =>
  new Uint8Array(bytes).buffer as ArrayBuffer;

const dom = {
  pages: [
    {
      size: [1, 1],
      sections: [{ wordGroups: [{ words: [{ box: [0, 0, 1, 1] }] }] }],
    },
  ],
};

const spans = (withText = true) => [
  {
    id: "span-d",
    spanType: "idpDigitization",
    attributes: JSON.stringify({
      pipelineRunId: "run-1",
      digitizationArtifacts: [
        {
          normalizedPdfAttachmentId: "doc.pdf",
          domAttachmentId: "dom.json.gz",
          textAttachmentId: withText ? "text.txt.gz" : undefined,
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

beforeEach(() => {
  vi.clearAllMocks();
  client.getSpans.mockResolvedValue(spans());
  client.getEcsReadUri.mockImplementation(
    async (ref: { fileName: string }) => `uri:${ref.fileName}`,
  );
  client.readBytes.mockImplementation(async (uri: string) => contentByUri[uri]);
});

describe("fetchDigitizedDocument", () => {
  it("reads the run's PDF, DOM and text from the buckets its span names", async () => {
    const document = await fetchDigitizedDocument(
      { id: "sdk" } as any,
      context,
    );

    expect(client.getSpans).toHaveBeenCalledWith("trace-1");
    expect(client.getEcsReadUri).toHaveBeenCalledWith(
      { bucketId: "b-pdf", fileName: "doc.pdf" },
      context,
    );
    expect(document.original).toBe("data:application/pdf;base64,JVBERg==");
    expect(document.dom).toEqual({
      Pages: [
        {
          Size: [1, 1],
          Sections: [{ WordGroups: [{ Words: [{ Box: [0, 0, 1, 1] }] }] }],
        },
      ],
    });
    expect(document.text).toBe("Invoice total 1");
  });

  it("opens without text when the run produced none, or it is unreadable", async () => {
    client.getSpans.mockResolvedValue(spans(false));
    expect(
      (await fetchDigitizedDocument({ id: "sdk-a" } as any, context)).text,
    ).toBe("");

    client.getSpans.mockResolvedValue(spans());
    client.readBytes.mockImplementation(async (uri: string) => {
      if (uri === "uri:text.txt.gz") throw new Error("gone");
      return contentByUri[uri];
    });
    expect(
      (await fetchDigitizedDocument({ id: "sdk-b" } as any, context)).text,
    ).toBe("");
  });

  it("shares one trace read between documents of the same run", async () => {
    const sdk = { id: "sdk-shared" } as any;

    await Promise.all([
      fetchDigitizedDocument(sdk, context),
      fetchDigitizedDocument(sdk, context),
    ]);

    expect(client.getSpans).toHaveBeenCalledTimes(1);
  });

  it("refuses a trace with no digitization for the run", async () => {
    client.getSpans.mockResolvedValue([]);

    await expect(
      fetchDigitizedDocument({ id: "sdk-c" } as any, context),
    ).rejects.toBeInstanceOf(DigitizedDocumentRefusal);
  });
});
