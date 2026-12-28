import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ToolCallConfirmationValue } from "@uipath/uipath-typescript/conversational-agent";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  ToolConfirmation,
  type ToolConfirmationLabels,
} from "../components/ToolConfirmation";
import { initI18n } from "../i18n";

beforeAll(() => {
  initI18n();
});

const labels: ToolConfirmationLabels = {
  cancel: "Cancel",
  confirm: "Confirm",
  statusCancelled: "Cancelled",
  statusConfirmed: "Confirmed",
};

const confirmationData = {
  toolName: "send_email",
  inputSchema: {
    type: "object",
    required: ["to"],
    properties: { to: { type: "string", title: "To" } },
  },
  inputValue: { to: "a@b.com" },
} as unknown as ToolCallConfirmationValue;

describe("ToolConfirmation — completed state", () => {
  it("shows the confirmed status when not rejected", () => {
    render(
      <ToolConfirmation
        confirmationData={confirmationData}
        isCompleted
        labels={labels}
        onApprove={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText("send_email")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
  });

  it("shows the cancelled status when rejected", () => {
    render(
      <ToolConfirmation
        confirmationData={confirmationData}
        isCompleted
        wasRejected
        labels={labels}
        onApprove={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });
});

describe("ToolConfirmation — active state", () => {
  it("renders the form pre-filled with the incoming input value", () => {
    render(
      <ToolConfirmation
        confirmationData={confirmationData}
        isCompleted={false}
        labels={labels}
        onApprove={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("a@b.com");
    expect(screen.getByText("Confirm")).toBeInTheDocument();
  });

  it("approves with the submitted form data when Confirm is clicked", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(
      <ToolConfirmation
        confirmationData={confirmationData}
        isCompleted={false}
        labels={labels}
        onApprove={onApprove}
        onCancel={vi.fn()}
      />,
    );
    await user.click(screen.getByText("Confirm"));
    await waitFor(() =>
      expect(onApprove).toHaveBeenCalledWith({
        input: expect.objectContaining({ to: "a@b.com" }),
      }),
    );
  });

  it("invokes onCancel when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <ToolConfirmation
        confirmationData={confirmationData}
        isCompleted={false}
        labels={labels}
        onApprove={vi.fn()}
        onCancel={onCancel}
      />,
    );
    await user.click(screen.getByText("Cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("ToolConfirmation — list of objects", () => {
  const inputValue = {
    documentType: "NB",
    validateOnly: false,
    items: [{ material: "chair", quantity: 4 }],
  };
  const requisition = {
    toolName: "Create_requisition",
    inputSchema: {
      type: "object",
      required: ["documentType", "items"],
      properties: {
        documentType: { type: "string" },
        validateOnly: { type: "boolean" },
        items: {
          type: "array",
          items: {
            type: "object",
            required: ["material"],
            properties: {
              material: { type: "string" },
              quantity: { type: "number" },
            },
          },
        },
      },
    },
    inputValue,
  } as unknown as ToolCallConfirmationValue;

  const renderCard = (data = requisition) => {
    const onApprove = vi.fn();
    const onCancel = vi.fn();
    render(
      <ToolConfirmation
        confirmationData={data}
        isCompleted={false}
        labels={labels}
        onApprove={onApprove}
        onCancel={onCancel}
      />,
    );
    return { onApprove, onCancel };
  };

  it("shows the card and approves the input unchanged", async () => {
    const user = userEvent.setup();
    const { onApprove } = renderCard();
    await user.click(screen.getByText("Confirm"));
    await waitFor(() =>
      expect(onApprove).toHaveBeenCalledWith({ input: inputValue }),
    );
  });

  it("approves an edited list item", async () => {
    const user = userEvent.setup();
    const { onApprove } = renderCard();
    fireEvent.change(screen.getByDisplayValue("chair"), {
      target: { value: "desk" },
    });
    await user.click(screen.getByText("Confirm"));
    await waitFor(() =>
      expect(onApprove).toHaveBeenCalledWith({
        input: { ...inputValue, items: [{ material: "desk", quantity: 4 }] },
      }),
    );
  });

  it("doesn't approve an item with an empty required field", async () => {
    const user = userEvent.setup();
    const { onApprove } = renderCard();
    await user.click(screen.getByText("Add item"));
    await user.click(screen.getByText("Confirm"));
    expect(onApprove).not.toHaveBeenCalled();

    await user.click(screen.getByLabelText("Remove items 2"));
    await user.click(screen.getByText("Confirm"));
    expect(onApprove).toHaveBeenCalledWith({ input: inputValue });
  });

  describe("when the form can't render", () => {
    // A null property makes the form throw while rendering.
    const broken = {
      ...requisition,
      inputSchema: { type: "object", properties: { items: null } },
    } as unknown as ToolCallConfirmationValue;

    beforeEach(() => {
      vi.spyOn(console, "error").mockImplementation(() => {});
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("shows the raw input and approves it unchanged", async () => {
      const user = userEvent.setup();
      const { onApprove } = renderCard(broken);
      expect(screen.getByText(/"material": "chair"/)).toBeInTheDocument();
      await user.click(screen.getByText("Confirm"));
      expect(onApprove).toHaveBeenCalledWith({ input: inputValue });
    });

    it("can still be cancelled", async () => {
      const user = userEvent.setup();
      const { onCancel } = renderCard(broken);
      await user.click(screen.getByText("Cancel"));
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });
});
