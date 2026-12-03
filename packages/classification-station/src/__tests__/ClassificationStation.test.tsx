/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClassificationStation } from "../ClassificationStation";
import {
  DATA_INPUTS,
  defineStubs,
  dispatch,
  mockArtifacts,
  request,
} from "./stubElements";

const TAG = "ui-du-classification-station-standalone-wc-element";

const mockWcReady = vi.fn<(...tags: string[]) => boolean>(() => true);
vi.mock("../useWcReady", () => ({
  useWcReady: (...tags: string[]) => mockWcReady(...tags),
}));

const mockUseResolvedArtifacts = vi.fn();
vi.mock("../useResolvedArtifacts", () => ({
  useResolvedArtifacts: (...args: any[]) => mockUseResolvedArtifacts(...args),
}));

const mockSubmitClassification = vi.fn();
const mockSaveClassificationAsDraft = vi.fn();
vi.mock("../saveClassificationUtil", () => ({
  submitClassification: (...args: any[]) => mockSubmitClassification(...args),
  saveClassificationAsDraft: (...args: any[]) =>
    mockSaveClassificationAsDraft(...args),
}));

const mockTrackTelemetry = vi.fn();
vi.mock("../utils/telemetryUtils", () => ({
  trackTelemetry: (...args: any[]) => mockTrackTelemetry(...args),
}));

defineStubs(TAG);

const sdk = {} as any;
const data = { DocumentId: "doc-123", FolderId: 42 } as any;

beforeEach(() => {
  vi.clearAllMocks();
  mockWcReady.mockReturnValue(true);
  mockUseResolvedArtifacts.mockImplementation((source: any) => ({
    artifacts: mockArtifacts,
    error: null,
    documentId: source.documentId ?? source.data?.DocumentId,
  }));
});

const element = (container: HTMLElement) => container.querySelector(TAG) as any;

describe("ClassificationStation", () => {
  it("hands the element its artifacts and defaults as properties", () => {
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} />,
    );
    const el = element(container);
    expect(el).not.toBeNull();
    expect(el.docTypes).toBe(mockArtifacts.docTypes);
    expect(el.dom).toBe(mockArtifacts.dom);
    expect(el.text).toBe("text");
    expect(el.original).toBe(mockArtifacts.original);
    expect(el.customizationInfo).toBe(mockArtifacts.customizationInfo);
    expect(el.documentId).toBe("doc-123");
    expect(el.theme).toBe("light");
    expect(el.language).toBe("en");
    expect(el.isReadonly).toBe(false);
    expect(el.enableSaveAsDraft).toBe(true);
  });

  it("passes a null classification through: it means an unclassified file", () => {
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} />,
    );
    const el = element(container);
    expect(el.assigned).toContain("classificationResults");
    expect(el.classificationResults).toBeNull();
  });

  it("leaves unset inputs unassigned so the element keeps its own defaults", () => {
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} />,
    );
    const el = element(container);
    expect(el.assigned).not.toContain("options");
    expect(el.assigned).not.toContain("pdfSettings");
    expect(el.assigned).not.toContain("save");
  });

  it("assigns documentId after the data, so the station mounts once with it", () => {
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} />,
    );
    const { assigned } = element(container);
    const at = assigned.indexOf("documentId");
    for (const input of DATA_INPUTS) {
      expect(assigned.indexOf(input)).toBeLessThan(at);
    }
    expect(assigned.filter((k: string) => k === "documentId")).toHaveLength(1);
  });

  it("assigns a command after documentId, so it reaches a loaded station", () => {
    const save = { validate: false };
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} save={save} />,
    );
    const el = element(container);
    expect(el.save).toBe(save);
    expect(el.assigned.indexOf("save")).toBeGreaterThan(
      el.assigned.indexOf("documentId"),
    );
  });

  it("forwards each new command object", () => {
    const { container, rerender } = render(
      <ClassificationStation artifacts={mockArtifacts} save={{}} />,
    );
    const el = element(container);
    const next = { value: true };
    rerender(
      <ClassificationStation
        artifacts={mockArtifacts}
        save={{}}
        discardChanges={next}
      />,
    );
    expect(el.discardChanges).toBe(next);
    expect(el.assigned.filter((k: string) => k === "save")).toHaveLength(2);
  });

  it("forwards the configuration inputs", () => {
    const options = {
      enableTokenFeatures: false,
      hideReportAsExceptionButton: true,
      documentViewerOptions: { disableSelection: true },
    };
    const pageUris = ["p1.png"];
    const { container } = render(
      <ClassificationStation
        artifacts={mockArtifacts}
        documentId="doc-9"
        theme="future-dark"
        isReadonly
        enableSaveAsDraft={false}
        options={options}
        pageUris={pageUris}
      />,
    );
    const el = element(container);
    expect(el.theme).toBe("future-dark");
    expect(el.isReadonly).toBe(true);
    expect(el.enableSaveAsDraft).toBe(false);
    expect(el.options).toBe(options);
    expect(el.pageUris).toBe(pageUris);
    expect(el.documentId).toBe("doc-9");
  });

  it("renders the persistent variant and force-destroys it on unmount", () => {
    const { container, unmount } = render(
      <ClassificationStation sdk={sdk} data={data} persistent />,
    );
    const el = element(container) ?? container.firstElementChild;
    expect(el.tagName.toLowerCase()).toBe(
      "ui-du-classification-station-standalone-wc-persistent-element",
    );
    expect(mockWcReady).toHaveBeenCalledWith(
      "ui-du-classification-station-standalone-wc-persistent-element",
    );
    el.forceDestroy = vi.fn();
    unmount();
    expect(el.forceDestroy).toHaveBeenCalledTimes(1);
  });

  it("shows the loading state until the element is defined", () => {
    mockWcReady.mockReturnValue(false);
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} />,
    );
    expect(element(container)).toBeNull();
    expect(container.textContent).toBe("Loading...");
  });

  it("shows the fetch error", () => {
    mockUseResolvedArtifacts.mockReturnValue({
      artifacts: null,
      error: "boom",
      documentId: undefined,
    });
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} />,
    );
    expect(container.textContent).toBe(
      "Failed to load document artifacts: boom",
    );
  });

  it.each([
    ["dirty", "onDirtyChange", true],
    ["hasChanges", "onHasChangesChange", true],
    [
      "splitClassifications",
      "onSplitClassifications",
      { split: [{ documentTypeId: "invoice", pageRange: "1-3" }] },
    ],
    ["createNewDocType", "onCreateNewDocType", undefined],
    ["saveResult", "onSaveResult", { success: false, error: "Invalid" }],
  ])("reports %s through %s", (event, prop, detail) => {
    const handler = vi.fn();
    const { container } = render(
      <ClassificationStation sdk={sdk} data={data} {...{ [prop]: handler }} />,
    );
    dispatch(element(container), event, detail);
    // A CustomEvent without a detail carries null.
    expect(handler).toHaveBeenCalledWith(detail ?? null);
  });

  it("reports loaded with no argument", () => {
    const onLoaded = vi.fn();
    const { container } = render(
      <ClassificationStation artifacts={mockArtifacts} onLoaded={onLoaded} />,
    );
    dispatch(element(container), "loaded", true);
    expect(onLoaded).toHaveBeenCalledWith();
  });

  describe("save flows", () => {
    it("persists a submit itself given sdk + data, and passes the outcome", async () => {
      mockSubmitClassification.mockResolvedValue({ success: true });
      const onSubmit = vi.fn();
      const { container } = render(
        <ClassificationStation sdk={sdk} data={data} onSubmit={onSubmit} />,
      );
      dispatch(element(container), "saveClassificationRequest", request);

      await waitFor(() =>
        expect(onSubmit).toHaveBeenCalledWith(request, { success: true }),
      );
      expect(mockSubmitClassification).toHaveBeenCalledWith(sdk, data, request);
      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "ClassificationStation.Submit",
        "ClassificationStation.Success",
      );
    });

    it("tracks a failed submit as an error", async () => {
      mockSubmitClassification.mockResolvedValue({
        success: false,
        error: "403",
      });
      const onSubmit = vi.fn();
      const { container } = render(
        <ClassificationStation sdk={sdk} data={data} onSubmit={onSubmit} />,
      );
      dispatch(element(container), "saveClassificationRequest", request);
      await waitFor(() => expect(onSubmit).toHaveBeenCalled());
      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "ClassificationStation.Submit",
        "ClassificationStation.Error",
      );
    });

    it("persists a draft itself given sdk + data", async () => {
      mockSaveClassificationAsDraft.mockResolvedValue({ success: true });
      const onSaveAsDraft = vi.fn();
      const { container } = render(
        <ClassificationStation
          sdk={sdk}
          data={data}
          onSaveAsDraft={onSaveAsDraft}
        />,
      );
      dispatch(element(container), "saveClassificationAsDraftRequest", request);
      await waitFor(() =>
        expect(onSaveAsDraft).toHaveBeenCalledWith(request, { success: true }),
      );
    });

    it("hands the request to the host, with no outcome, in pre-fetched mode", () => {
      const onSubmit = vi.fn();
      const onSaveAsDraft = vi.fn();
      const { container } = render(
        <ClassificationStation
          artifacts={mockArtifacts}
          onSubmit={onSubmit}
          onSaveAsDraft={onSaveAsDraft}
        />,
      );
      dispatch(element(container), "saveClassificationRequest", request);
      dispatch(element(container), "saveClassificationAsDraftRequest", request);

      expect(onSubmit).toHaveBeenCalledWith(request);
      expect(onSaveAsDraft).toHaveBeenCalledWith(request);
      expect(mockSubmitClassification).not.toHaveBeenCalled();
      expect(mockSaveClassificationAsDraft).not.toHaveBeenCalled();
    });

    it("does not persist when data names no folder", () => {
      const onSubmit = vi.fn();
      const { container } = render(
        <ClassificationStation
          sdk={sdk}
          data={{ DocumentId: "doc-123" } as any}
          onSubmit={onSubmit}
        />,
      );
      dispatch(element(container), "saveClassificationRequest", request);
      expect(onSubmit).toHaveBeenCalledWith(request);
      expect(mockSubmitClassification).not.toHaveBeenCalled();
    });

    it("always leaves an exception report to the host", () => {
      const onReportException = vi.fn();
      const exception = {
        documentId: "doc-123",
        exceptionReport: { DocumentId: "doc-123", Reason: "Unreadable" },
      };
      const { container } = render(
        <ClassificationStation
          sdk={sdk}
          data={data}
          onReportException={onReportException}
        />,
      );
      dispatch(element(container), "saveExceptionReportRequest", exception);
      expect(onReportException).toHaveBeenCalledWith(exception);
      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "ClassificationStation.ExceptionRequest",
        "ClassificationStation.Success",
      );
    });

    it("dispatches to the latest handler without rebinding", () => {
      const first = vi.fn();
      const second = vi.fn();
      const { container, rerender } = render(
        <ClassificationStation artifacts={mockArtifacts} onSubmit={first} />,
      );
      rerender(
        <ClassificationStation artifacts={mockArtifacts} onSubmit={second} />,
      );
      dispatch(element(container), "saveClassificationRequest", request);
      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledWith(request);
    });
  });
});
