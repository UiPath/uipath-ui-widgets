import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { AgentSchemaField } from "../components/AgentSchemaForm/AgentSchemaField";
import type { InputSchemaProperty } from "../components/AgentSchemaForm/types";
import { initI18n } from "../i18n";

beforeAll(() => {
  initI18n();
});

const arrayProp = {
  type: "array",
  description: "Tags to attach",
} as unknown as InputSchemaProperty;

/** Controlled wrapper so chip edits persist across re-renders. */
const Harness = ({
  initial = [],
  onChange,
}: {
  initial?: string[];
  onChange?: (v: unknown) => void;
}) => {
  const [value, setValue] = useState<string[]>(initial);
  return (
    <AgentSchemaField
      prop={arrayProp}
      fieldKey="tags"
      value={value}
      onChange={(v) => {
        setValue(v as string[]);
        onChange?.(v);
      }}
    />
  );
};

describe("ArrayField", () => {
  it("renders existing chips and the field description", () => {
    render(<Harness initial={["alpha", "beta"]} />);
    expect(screen.getByText("alpha")).toBeInTheDocument();
    expect(screen.getByText("beta")).toBeInTheDocument();
    expect(screen.getByText("Tags to attach")).toBeInTheDocument();
  });

  it("shows an add-entry hint while empty and hides it once chips exist", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(
      screen.getByPlaceholderText("Type and press Enter to add"),
    ).toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "alpha{Enter}");
    expect(
      screen.queryByPlaceholderText("Type and press Enter to add"),
    ).not.toBeInTheDocument();
  });

  it("adds a chip on Enter and clears the input", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole("textbox");
    await user.type(input, "gamma{Enter}");
    expect(screen.getByText("gamma")).toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("adds a chip on blur", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole("textbox");
    await user.type(input, "delta");
    await user.tab();
    expect(screen.getByText("delta")).toBeInTheDocument();
  });

  it("does not add a chip for whitespace-only input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const input = screen.getByRole("textbox");
    await user.type(input, "   {Enter}");
    // the `if (trimmed)` guard skips onChange entirely; input just clears
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("");
  });

  it("removes a chip via its remove button", async () => {
    const user = userEvent.setup();
    render(<Harness initial={["keep", "drop"]} />);
    await user.click(screen.getByLabelText("Remove drop"));
    expect(screen.queryByText("drop")).not.toBeInTheDocument();
    expect(screen.getByText("keep")).toBeInTheDocument();
  });

  it("removes the last chip on Backspace when the input is empty", async () => {
    const user = userEvent.setup();
    render(<Harness initial={["one", "two"]} />);
    const input = screen.getByRole("textbox");
    input.focus();
    await user.keyboard("{Backspace}");
    expect(screen.queryByText("two")).not.toBeInTheDocument();
    expect(screen.getByText("one")).toBeInTheDocument();
  });
});

describe("ArrayField — list of objects", () => {
  const lines = {
    type: "array",
    items: {
      type: "object",
      properties: {
        material: { type: "string" },
        quantity: { type: "integer" },
      },
    },
  } as unknown as InputSchemaProperty;

  const renderField = (prop: InputSchemaProperty, initial?: unknown) => {
    const onChange = vi.fn();
    const onValidationError = vi.fn();
    const Field = () => {
      const [value, setValue] = useState(initial);
      return (
        <AgentSchemaField
          prop={prop}
          fieldKey="items"
          value={value}
          onChange={(v) => {
            setValue(v);
            onChange(v);
          }}
          onValidationError={onValidationError}
        />
      );
    };
    render(<Field />);
    return { onChange, onValidationError };
  };

  it("shows each item's own fields", () => {
    renderField(lines, [{ material: "chair" }, { material: "desk" }]);
    expect(screen.getByText("items 1")).toBeInTheDocument();
    expect(screen.getByText("items 2")).toBeInTheDocument();
    expect(screen.getByDisplayValue("chair")).toBeInTheDocument();
    expect(screen.getByDisplayValue("desk")).toBeInTheDocument();
  });

  it("edits one item without changing the others", () => {
    const { onChange } = renderField(lines, [
      { material: "chair", quantity: 4 },
      { material: "desk", quantity: 1 },
    ]);
    fireEvent.change(screen.getByDisplayValue("chair"), {
      target: { value: "stool" },
    });
    expect(onChange).toHaveBeenLastCalledWith([
      { material: "stool", quantity: 4 },
      { material: "desk", quantity: 1 },
    ]);
  });

  it("adds and removes items", async () => {
    const user = userEvent.setup();
    const { onChange } = renderField(lines, [{ material: "chair" }]);
    await user.click(screen.getByText("Add item"));
    expect(onChange).toHaveBeenLastCalledWith([{ material: "chair" }, {}]);
    await user.click(screen.getByLabelText("Remove items 1"));
    expect(onChange).toHaveBeenLastCalledWith([{}]);
    expect(screen.queryByDisplayValue("chair")).not.toBeInTheDocument();
  });

  it("shows objects when the schema doesn't describe the items", () => {
    renderField(arrayProp, [{ a: 1 }]);
    expect(screen.getByRole("textbox")).toHaveValue('{\n  "a": 1\n}');
  });

  it("shows nested lists and adds another list", async () => {
    const user = userEvent.setup();
    const { onChange } = renderField(arrayProp, [["alpha"], ["beta"]]);
    expect(screen.getByText("alpha")).toBeInTheDocument();
    expect(screen.getByText("beta")).toBeInTheDocument();
    await user.click(screen.getByText("Add item"));
    expect(onChange).toHaveBeenLastCalledWith([["alpha"], ["beta"], []]);
  });

  it.each([
    ["objects", { a: 1 }, {}],
    ["lists", ["alpha"], []],
  ])(
    "keeps adding %s after the last item is removed",
    async (_, item, added) => {
      const user = userEvent.setup();
      const { onChange } = renderField(arrayProp, [item]);
      await user.click(screen.getByLabelText("Remove items 1"));
      expect(onChange).toHaveBeenLastCalledWith([]);
      await user.click(screen.getByText("Add item"));
      expect(onChange).toHaveBeenLastCalledWith([added]);
    },
  );

  it("stays invalid until every item is valid or removed", async () => {
    const user = userEvent.setup();
    const { onValidationError } = renderField(arrayProp, [{ a: 1 }, { b: 2 }]);
    const [first, second] = screen.getAllByRole("textbox");
    fireEvent.change(first, { target: { value: "{" } });
    fireEvent.change(second, { target: { value: '{"b":3}' } });
    expect(first).toHaveValue("{");
    expect(onValidationError).toHaveBeenLastCalledWith(true);

    await user.click(screen.getByLabelText("Remove items 1"));
    expect(onValidationError).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("textbox")).toHaveValue('{"b":3}');
  });

  it("stays invalid until every JSON field of an item is valid", () => {
    const { onValidationError } = renderField(
      {
        type: "array",
        items: {
          type: "object",
          properties: { header: { type: "object" }, body: { type: "object" } },
        },
      },
      [{ header: {}, body: {} }],
    );
    const [header, body] = screen.getAllByRole("textbox");
    fireEvent.change(header, { target: { value: "{" } });
    fireEvent.change(body, { target: { value: "{" } });
    fireEvent.change(header, { target: { value: "{}" } });
    expect(onValidationError).toHaveBeenLastCalledWith(true);

    fireEvent.change(body, { target: { value: "{}" } });
    expect(onValidationError).toHaveBeenLastCalledWith(false);
  });
});
