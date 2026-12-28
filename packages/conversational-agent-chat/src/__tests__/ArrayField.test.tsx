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

describe("ArrayField — items chips can't show", () => {
  const objectItems = {
    type: "array",
    description: "Order lines",
    items: { type: "object", properties: { material: { type: "string" } } },
  } as unknown as InputSchemaProperty;

  const renderField = (
    prop: InputSchemaProperty,
    initial: unknown,
    spies: {
      onChange?: (v: unknown) => void;
      onValidationError?: (v: boolean) => void;
    } = {},
  ) => {
    const Field = () => {
      const [value, setValue] = useState<unknown>(initial);
      return (
        <AgentSchemaField
          prop={prop}
          fieldKey="items"
          value={value}
          onChange={(v) => {
            setValue(v);
            spies.onChange?.(v);
          }}
          onValidationError={spies.onValidationError}
        />
      );
    };
    render(<Field />);
    return screen.getByRole("textbox") as HTMLTextAreaElement;
  };

  it("shows a list of objects as editable JSON", () => {
    const value = [{ material: "chair" }];
    const editor = renderField(objectItems, value);
    expect(JSON.parse(editor.value)).toEqual(value);
    expect(screen.getByText("Order lines")).toBeInTheDocument();
  });

  it("starts from an empty list when there is no value", () => {
    expect(renderField(objectItems, undefined).value).toBe("[]");
  });

  it.each([
    ["objects", [{ a: 1 }]],
    ["lists", [["a"], ["b"]]],
  ])("handles %s when the schema doesn't describe the items", (_, value) => {
    const editor = renderField(arrayProp, value);
    expect(JSON.parse(editor.value)).toEqual(value);
  });

  it("doesn't crash when the value isn't a list", () => {
    const editor = renderField(arrayProp, { a: 1 });
    expect(JSON.parse(editor.value)).toEqual({ a: 1 });
  });

  it("reports edits as parsed values", () => {
    const onChange = vi.fn();
    const editor = renderField(objectItems, [{ material: "chair" }], {
      onChange,
    });
    fireEvent.change(editor, { target: { value: '[{"material":"desk"}]' } });
    expect(onChange).toHaveBeenLastCalledWith([{ material: "desk" }]);
  });

  it("keeps the text and flags an error while the JSON is invalid", () => {
    const onValidationError = vi.fn();
    // No `items` in the schema: the editor must survive the value being cleared.
    const editor = renderField(arrayProp, [{ a: 1 }], { onValidationError });
    fireEvent.change(editor, { target: { value: "[{" } });
    expect(screen.getByRole("textbox")).toHaveValue("[{");
    expect(screen.getByText("Invalid JSON syntax")).toBeInTheDocument();
    expect(onValidationError).toHaveBeenLastCalledWith(true);

    fireEvent.change(editor, { target: { value: '{"a":1}' } });
    expect(screen.getByText("Value must be a JSON array")).toBeInTheDocument();
    expect(onValidationError).toHaveBeenLastCalledWith(true);

    fireEvent.change(editor, { target: { value: "[]" } });
    expect(onValidationError).toHaveBeenLastCalledWith(false);
  });
});
