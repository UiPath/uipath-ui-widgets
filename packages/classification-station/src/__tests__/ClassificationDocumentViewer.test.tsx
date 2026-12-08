/* eslint-disable @typescript-eslint/no-explicit-any */
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClassificationDocumentViewer } from "../ClassificationDocumentViewer";
import { ClassificationForm } from "../ClassificationForm";
import { defineStubs, dispatch, mockArtifacts } from "./stubElements";

const TAG = "ui-du-classification-document-viewer-standalone-wc-element";
const FORM_TAG = "ui-du-classification-form-standalone-wc-element";

const mockWcReady = vi.fn<(...tags: string[]) => boolean>(() => true);
vi.mock("../useWcReady", () => ({
  useWcReady: (...tags: string[]) => mockWcReady(...tags),
}));

const mockUseResolvedArtifacts = vi.fn();
vi.mock("../useResolvedArtifacts", () => ({
  useResolvedArtifacts: (...args: any[]) => mockUseResolvedArtifacts(...args),
}));

vi.mock("../utils/telemetryUtils", () => ({ trackTelemetry: vi.fn() }));

defineStubs(TAG, FORM_TAG);

const viewerArtifacts = {
  dom: mockArtifacts.dom,
  text: mockArtifacts.text,
  original: mockArtifacts.original,
};

beforeEach(() => {
  vi.clearAllMocks();
  mockWcReady.mockReturnValue(true);
  mockUseResolvedArtifacts.mockImplementation((source: any) => ({
    artifacts: source.artifacts ?? mockArtifacts,
    error: null,
    documentId: source.documentId ?? source.data?.DocumentId,
  }));
});

const element = (container: HTMLElement, tag = TAG) =>
  container.querySelector(tag) as any;

describe("ClassificationDocumentViewer", () => {
  it("hands the element the original's file name", () => {
    const { container } = render(
      <ClassificationDocumentViewer
        artifacts={{ ...viewerArtifacts, originalFileName: "請求書.pdf" }}
        documentId="doc-1"
      />,
    );

    expect(element(container).originalFileName).toBe("請求書.pdf");
  });

  it("hands the element the document, and nothing to classify", () => {
    const { container } = render(
      <ClassificationDocumentViewer
        artifacts={viewerArtifacts}
        documentId="doc-1"
      />,
    );
    const el = element(container);
    expect(el.dom).toBe(viewerArtifacts.dom);
    expect(el.text).toBe("text");
    expect(el.original).toBe(viewerArtifacts.original);
    expect(el.documentId).toBe("doc-1");
    expect(el.theme).toBe("light");
    expect(el.assigned).not.toContain("docTypes");
    expect(el.assigned).not.toContain("classificationResults");
    expect(el.assigned).not.toContain("save");
  });

  it("reads a Flow ProcessedDocument in viewer scope", () => {
    const processedDocument = { metadata: { pipelineRunId: "run-1" } } as any;
    render(
      <ClassificationDocumentViewer
        sdk={{} as any}
        processedDocument={processedDocument}
      />,
    );
    const [source, scope] = mockUseResolvedArtifacts.mock.calls[0];
    expect(source).toMatchObject({ processedDocument });
    expect(scope).toBe("viewer");
  });

  it("leaves customizationInfo unassigned when unset, so a linked viewer takes the form's", () => {
    const { container } = render(
      <ClassificationDocumentViewer artifacts={viewerArtifacts} />,
    );
    expect(element(container).assigned).not.toContain("customizationInfo");
  });

  it("assigns documentId last", () => {
    const { container } = render(
      <ClassificationDocumentViewer
        artifacts={mockArtifacts}
        documentId="doc-1"
        options={{}}
      />,
    );
    expect(element(container).assigned.at(-1)).toBe("documentId");
  });

  it("forwards options and rendering inputs", () => {
    const options = {
      documentViewerOptions: { floatingButtonsOptions: { hideZoom: true } },
    };
    const pdfSettings = { cMapUrl: "/cmaps/" };
    const { container } = render(
      <ClassificationDocumentViewer
        artifacts={viewerArtifacts}
        options={options}
        pdfSettings={pdfSettings}
        theme="dark"
      />,
    );
    const el = element(container);
    expect(el.options).toBe(options);
    expect(el.pdfSettings).toBe(pdfSettings);
    expect(el.theme).toBe("dark");
  });

  it("waits for the form's tag too", () => {
    render(<ClassificationDocumentViewer artifacts={viewerArtifacts} />);
    expect(mockWcReady).toHaveBeenCalledWith(TAG, FORM_TAG);
  });

  it.each([
    ["currentPageChange", "onCurrentPageChange", 3],
    ["pageCountChange", "onPageCountChange", 12],
  ])("reports %s through %s", (event, prop, detail) => {
    const handler = vi.fn();
    const { container } = render(
      <ClassificationDocumentViewer
        artifacts={viewerArtifacts}
        {...{ [prop]: handler }}
      />,
    );
    dispatch(element(container), event, detail);
    expect(handler).toHaveBeenCalledWith(detail);
  });

  it.each([
    ["loaded", "onLoaded"],
    ["ready", "onReady"],
  ])("reports %s through %s with no argument", (event, prop) => {
    const handler = vi.fn();
    const { container } = render(
      <ClassificationDocumentViewer
        artifacts={viewerArtifacts}
        {...{ [prop]: handler }}
      />,
    );
    dispatch(element(container), event, true);
    expect(handler).toHaveBeenCalledWith();
  });

  it("connects in the same commit as a linked form, each with the shared instance-id", () => {
    const { container } = render(
      <div>
        <ClassificationForm artifacts={mockArtifacts} instanceId="cs-7" />
        <ClassificationDocumentViewer
          artifacts={mockArtifacts}
          instanceId="cs-7"
        />
      </div>,
    );
    const form = element(container, FORM_TAG);
    const viewer = element(container);
    expect(form.instanceIdAtConnect).toBe("cs-7");
    expect(viewer.instanceIdAtConnect).toBe("cs-7");
  });

  it("force-destroys the persistent variant on unmount", () => {
    const { container, unmount } = render(
      <ClassificationDocumentViewer artifacts={viewerArtifacts} persistent />,
    );
    const el = container.firstElementChild as any;
    expect(el.tagName.toLowerCase()).toBe(
      TAG.replace(/-element$/, "-persistent-element"),
    );
    el.forceDestroy = vi.fn();
    unmount();
    expect(el.forceDestroy).toHaveBeenCalledTimes(1);
  });
});
