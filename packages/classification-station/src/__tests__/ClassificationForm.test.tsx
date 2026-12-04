/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClassificationForm } from "../ClassificationForm";
import {
  DATA_INPUTS,
  defineStubs,
  dispatch,
  mockArtifacts,
  request,
} from "./stubElements";

const TAG = "ui-du-classification-form-standalone-wc-element";
const VIEWER_TAG = "ui-du-classification-document-viewer-standalone-wc-element";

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

vi.mock("../utils/telemetryUtils", () => ({ trackTelemetry: vi.fn() }));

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

const element = (container: HTMLElement) => container.firstElementChild as any;

describe("ClassificationForm", () => {
  it("hands the element the classification inputs, not the viewer's", () => {
    const { container } = render(<ClassificationForm sdk={sdk} data={data} />);
    const el = element(container);
    expect(el.tagName.toLowerCase()).toBe(TAG);
    expect(el.docTypes).toBe(mockArtifacts.docTypes);
    expect(el.dom).toBe(mockArtifacts.dom);
    expect(el.classificationResults).toBeNull();
    expect(el.customizationInfo).toBe(mockArtifacts.customizationInfo);
    expect(el.documentId).toBe("doc-123");
    expect(el.enableSaveAsDraft).toBe(true);
    expect(el.assigned).not.toContain("original");
    expect(el.assigned).not.toContain("text");
    expect(el.assigned).not.toContain("pdfSettings");
  });

  it("sets instance-id as an attribute before the element connects", () => {
    const { container } = render(
      <ClassificationForm artifacts={mockArtifacts} instanceId="cs-1" />,
    );
    const el = element(container);
    expect(el.getAttribute("instance-id")).toBe("cs-1");
    expect(el.instanceIdAtConnect).toBe("cs-1");
  });

  it("assigns documentId after the data it carries", () => {
    const { container } = render(<ClassificationForm sdk={sdk} data={data} />);
    const { assigned } = element(container);
    const at = assigned.indexOf("documentId");
    for (const input of DATA_INPUTS.filter((k) => assigned.includes(k))) {
      expect(assigned.indexOf(input)).toBeLessThan(at);
    }
  });

  it("waits for the viewer's tag too, so a linked pair connects together", () => {
    render(<ClassificationForm artifacts={mockArtifacts} />);
    expect(mockWcReady).toHaveBeenCalledWith(TAG, VIEWER_TAG);

    render(<ClassificationForm artifacts={mockArtifacts} persistent />);
    expect(mockWcReady).toHaveBeenCalledWith(
      TAG.replace(/-element$/, "-persistent-element"),
      VIEWER_TAG.replace(/-element$/, "-persistent-element"),
    );
  });

  it("forwards options and commands", () => {
    const options = { hideSubmitButton: true };
    const save = { validate: true };
    const discardChanges = { value: true };
    const { container } = render(
      <ClassificationForm
        artifacts={mockArtifacts}
        options={options}
        save={save}
        discardChanges={discardChanges}
      />,
    );
    const el = element(container);
    expect(el.options).toBe(options);
    expect(el.save).toBe(save);
    expect(el.discardChanges).toBe(discardChanges);
  });

  it("persists a submit itself given sdk + data, as the station does", async () => {
    mockSubmitClassification.mockResolvedValue({ success: true });
    const onSubmit = vi.fn();
    const { container } = render(
      <ClassificationForm sdk={sdk} data={data} onSubmit={onSubmit} />,
    );
    dispatch(element(container), "saveClassificationRequest", request);
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(request, { success: true }),
    );
    expect(mockSubmitClassification).toHaveBeenCalledWith(sdk, data, request);
  });

  it("persists a draft itself given sdk + data", async () => {
    mockSaveClassificationAsDraft.mockResolvedValue({ success: true });
    const onSaveAsDraft = vi.fn();
    const { container } = render(
      <ClassificationForm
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

  it.each([
    ["dirty", "onDirtyChange", true],
    ["hasChanges", "onHasChangesChange", false],
    ["saveResult", "onSaveResult", { success: true }],
    ["resultChanged", "onResultChanged", { classificationResults: [] }],
  ])("reports %s through %s", (event, prop, detail) => {
    const handler = vi.fn();
    const { container } = render(
      <ClassificationForm artifacts={mockArtifacts} {...{ [prop]: handler }} />,
    );
    dispatch(element(container), event, detail);
    expect(handler).toHaveBeenCalledWith(detail);
  });

  it("leaves an exception report to the host", () => {
    const onReportException = vi.fn();
    const exception = {
      documentId: "doc-123",
      exceptionReport: { DocumentId: "doc-123", Reason: "Unreadable" },
    };
    const { container } = render(
      <ClassificationForm
        sdk={sdk}
        data={data}
        onReportException={onReportException}
      />,
    );
    dispatch(element(container), "saveExceptionReportRequest", exception);
    expect(onReportException).toHaveBeenCalledWith(exception);
  });

  it("force-destroys the persistent variant on unmount", () => {
    const { container, unmount } = render(
      <ClassificationForm artifacts={mockArtifacts} persistent />,
    );
    const el = element(container);
    expect(el.tagName.toLowerCase()).toBe(
      TAG.replace(/-element$/, "-persistent-element"),
    );
    el.forceDestroy = vi.fn();
    unmount();
    expect(el.forceDestroy).toHaveBeenCalledTimes(1);
  });

  it("shows the loading state until both elements are defined", () => {
    mockWcReady.mockReturnValue(false);
    const { container } = render(
      <ClassificationForm artifacts={mockArtifacts} />,
    );
    expect(container.textContent).toBe("Loading...");
  });
});
