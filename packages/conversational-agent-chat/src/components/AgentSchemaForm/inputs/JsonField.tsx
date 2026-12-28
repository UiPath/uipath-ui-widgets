import { Textarea, cn } from "@uipath/apollo-wind";
import { useState } from "react";
import { useWidgetTranslation } from "../../../i18n/useWidgetTranslation";

import { FieldShell } from "../FieldShell";

interface JsonFieldProps {
  /** The JSON type the edited text must parse to. */
  kind: "object" | "array";
  value: unknown;
  onChange: (value: unknown) => void;
  onValidationError?: (hasError: boolean) => void;
  error?: boolean;
  disabled?: boolean;
  label: React.ReactNode;
  description?: string;
}

/** Free-form JSON editor for values that have no simpler field. */
export const JsonField = ({
  kind,
  value,
  onChange,
  onValidationError,
  error = false,
  disabled,
  label,
  description,
}: JsonFieldProps) => {
  const { t } = useWidgetTranslation();
  const [text, setText] = useState(() => {
    if (value === undefined || value === null)
      return kind === "array" ? "[]" : "{}";
    return typeof value === "object"
      ? JSON.stringify(value, null, 2)
      : String(value);
  });
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextText = e.target.value;
    setText(nextText);
    try {
      const parsed = JSON.parse(nextText);
      const isExpectedKind =
        kind === "array"
          ? Array.isArray(parsed)
          : typeof parsed === "object" &&
            parsed !== null &&
            !Array.isArray(parsed);
      if (!isExpectedKind) {
        setJsonError(
          kind === "array"
            ? t("agent_schema_error_json_array")
            : t("agent_schema_error_json_object"),
        );
        onValidationError?.(true);
        onChange(undefined);
      } else {
        setJsonError(null);
        onValidationError?.(false);
        onChange(parsed);
      }
    } catch {
      setJsonError(t("agent_schema_error_json_syntax"));
      onValidationError?.(true);
      onChange(undefined);
    }
  };

  const hasError = error || !!jsonError;

  return (
    <FieldShell
      label={label}
      error={hasError}
      disabled={disabled}
      helperText={jsonError ?? description}
    >
      <Textarea
        value={text}
        onChange={handleChange}
        disabled={disabled}
        className={cn(
          "min-h-14 resize-y bg-background",
          hasError && "border-destructive focus-visible:ring-destructive",
        )}
      />
    </FieldShell>
  );
};
