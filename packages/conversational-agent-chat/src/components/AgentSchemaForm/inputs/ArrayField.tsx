import { Badge, Input, cn } from "@uipath/apollo-wind";
import { Close } from "@uipath/apollo-react/icons";
import { type ChangeEvent, useState } from "react";
import { useWidgetTranslation } from "../../../i18n/useWidgetTranslation";

import type { AgentSchemaFieldProps } from "../AgentSchemaField";
import { FieldShell } from "../FieldShell";
import type { InputSchemaProperty } from "../types";
import { JsonField } from "./JsonField";

interface ArrayFieldProps extends AgentSchemaFieldProps {
  label: React.ReactNode;
}

/**
 * Chips can only show and edit plain values. Lists of objects or lists, and
 * values that aren't a list at all, need the JSON editor.
 */
const needsJsonEditor = (prop: InputSchemaProperty, value: unknown) => {
  const { items } = prop;
  if (items?.type === "object" || items?.type === "array" || items?.properties)
    return true;
  if (value === undefined || value === null) return false;
  if (!Array.isArray(value)) return true;
  return value.some((item) => typeof item === "object" && item !== null);
};

export const ArrayField = (props: ArrayFieldProps) => {
  // Decided once: the value is cleared while the JSON being typed is invalid,
  // and switching to chips then would discard the user's text.
  const [useJsonEditor] = useState(() =>
    needsJsonEditor(props.prop, props.value),
  );

  if (!useJsonEditor) return <ChipsField {...props} />;

  return (
    <JsonField
      kind="array"
      value={props.value}
      onChange={props.onChange}
      onValidationError={props.onValidationError}
      error={props.error}
      disabled={props.disabled}
      label={props.label}
      description={props.prop.description}
    />
  );
};

const ChipsField = ({
  prop,
  value,
  onChange,
  error = false,
  disabled,
  label,
}: ArrayFieldProps) => {
  const { t } = useWidgetTranslation();
  const chips = (value as string[] | undefined) ?? [];
  const [inputValue, setInputValue] = useState("");

  const addChip = () => {
    const trimmed = inputValue.trim();
    if (trimmed) onChange([...chips, trimmed]);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addChip();
    } else if (e.key === "Backspace" && inputValue === "") {
      onChange(chips.slice(0, -1));
    }
  };

  return (
    <FieldShell
      label={label}
      error={error}
      disabled={disabled}
      helperText={prop.description}
    >
      <div
        className={cn(
          "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border border-input bg-background px-3 py-1 text-sm",
          "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          error && "border-destructive focus-within:ring-destructive",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {chips.map((chip, i) => (
          <Badge key={i} variant="secondary" className="gap-1 pr-1">
            <span>{chip}</span>
            <button
              type="button"
              aria-label={t("agent_schema_remove_chip", { chip })}
              disabled={disabled}
              onClick={() => onChange(chips.filter((_, idx) => idx !== i))}
              className="rounded px-1 text-muted-foreground hover:text-foreground disabled:pointer-events-none"
            >
              <Close size={10} aria-hidden="true" />
            </button>
          </Badge>
        ))}
        <Input
          value={inputValue}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setInputValue(e.target.value)
          }
          onKeyDown={handleKeyDown}
          onBlur={addChip}
          disabled={disabled}
          placeholder={
            chips.length === 0 ? t("agent_schema_array_placeholder") : undefined
          }
          className="h-6 min-w-32 flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
    </FieldShell>
  );
};
