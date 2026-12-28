import { Badge, Button, Input, cn } from "@uipath/apollo-wind";
import { Close } from "@uipath/apollo-react/icons";
import { type ChangeEvent, useRef, useState } from "react";
import { useWidgetTranslation } from "../../../i18n/useWidgetTranslation";

import type { AgentSchemaFieldProps } from "../AgentSchemaField";
import { AgentSchemaField } from "../AgentSchemaField";
import { FieldShell } from "../FieldShell";
import type { InputSchemaProperty } from "../types";
import { getNestedErrorMap } from "./validation";

interface ArrayFieldProps extends AgentSchemaFieldProps {
  label: React.ReactNode;
}

const isStructuredType = (type?: string) =>
  type === "object" || type === "array";

// An item is `undefined` while the JSON typed for it is invalid.
const isStructuredItem = (item: unknown) =>
  item === undefined || (typeof item === "object" && item !== null);

// Without a usable item schema, go by the item itself.
const getItemProp = (
  items: InputSchemaProperty | undefined,
  item: unknown,
): InputSchemaProperty =>
  items && isStructuredType(items.type)
    ? items
    : { type: Array.isArray(item) ? "array" : "object" };

/** Chips for plain values, a field per item for objects and nested lists. */
export const ArrayField = (props: ArrayFieldProps) => {
  const hasStructuredItems =
    isStructuredType(props.prop.items?.type) ||
    (Array.isArray(props.value) && props.value.some(isStructuredItem));

  return hasStructuredItems ? (
    <ItemsField {...props} />
  ) : (
    <ChipsField {...props} />
  );
};

const ItemsField = ({
  prop,
  fieldKey,
  value,
  onChange,
  onValidationError,
  error = false,
  errorMap,
  disabled,
  label,
}: ArrayFieldProps) => {
  const { t } = useWidgetTranslation();
  const list = (value as unknown[] | undefined) ?? [];
  // Stable keys, so removing an item doesn't shift the others' field state.
  const [keys, setKeys] = useState(() => list.map((_, i) => i));
  const invalidKeys = useRef(new Set<number>());

  const setInvalid = (key: number, isInvalid: boolean) => {
    if (isInvalid) invalidKeys.current.add(key);
    else invalidKeys.current.delete(key);
    onValidationError?.(invalidKeys.current.size > 0);
  };

  const addItem = () => {
    setKeys([...keys, Math.max(-1, ...keys) + 1]);
    onChange([...list, prop.items?.type === "array" ? [] : {}]);
  };

  const removeItem = (index: number) => {
    setInvalid(keys[index], false);
    setKeys(keys.filter((_, i) => i !== index));
    onChange(list.filter((_, i) => i !== index));
  };

  return (
    <FieldShell label={label} error={error} helperText={prop.description}>
      {list.map((item, i) => {
        const title = `${prop.items?.title ?? prop.title ?? fieldKey} ${i + 1}`;
        return (
          <div key={keys[i]} className="flex items-start gap-1">
            <div className="min-w-0 flex-1">
              <AgentSchemaField
                prop={{ ...getItemProp(prop.items, item), title }}
                fieldKey={title}
                value={item}
                onChange={(next) =>
                  onChange(list.map((old, idx) => (idx === i ? next : old)))
                }
                onValidationError={(isInvalid) =>
                  setInvalid(keys[i], isInvalid)
                }
                error={errorMap?.[i] ?? false}
                errorMap={getNestedErrorMap(errorMap, String(i))}
                disabled={disabled}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground"
              aria-label={t("agent_schema_remove_chip", { chip: title })}
              disabled={disabled}
              onClick={() => removeItem(i)}
            >
              <Close size={10} aria-hidden="true" />
            </Button>
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={disabled}
        onClick={addItem}
      >
        {t("agent_schema_add_item")}
      </Button>
    </FieldShell>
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
