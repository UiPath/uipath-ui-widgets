import type { InputSchemaProperty } from "../types";

/**
 * Returns true if a field value should be considered empty for required validation.
 */
export const isFieldEmpty = (value: unknown): boolean => {
  if (value == null || value === "") return true;
  return Array.isArray(value) && value.length === 0;
};

/**
 * Recursively collects dot-notation paths for empty required fields within an
 * object or a list of objects.
 */
export const collectRequiredErrors = (
  value: unknown,
  prop: InputSchemaProperty,
  prefix: string,
  errors: Record<string, boolean>,
): void => {
  if (prop.type === "array") {
    if (!Array.isArray(value) || !prop.items) return;
    for (const [i, item] of value.entries()) {
      const itemPath = `${prefix}.${i}`;
      collectRequiredErrors(item, prop.items, itemPath, errors);
      if (errors[itemPath]) errors[prefix] = true;
    }
    return;
  }
  if (prop.type !== "object") return;
  const nestedProps = prop.properties as
    | Record<string, InputSchemaProperty>
    | undefined;
  if (!nestedProps || Object.keys(nestedProps).length === 0) return;

  const objectValue = (
    value === undefined || value === null ? {} : value
  ) as Record<string, unknown>;
  const required = (prop.required as string[] | undefined) ?? [];

  for (const [key, nestedProp] of Object.entries(nestedProps)) {
    const fullPath = `${prefix}.${key}`;
    const nestedValue = objectValue[key];

    if (required.includes(key) && isFieldEmpty(nestedValue)) {
      errors[fullPath] = true;
      errors[prefix] = true;
    }

    if (nestedProp?.type === "array") {
      collectRequiredErrors(nestedValue, nestedProp, fullPath, errors);
      if (errors[fullPath]) errors[prefix] = true;
    }

    if (nestedProp?.type === "object") {
      const nestedHasProps =
        nestedProp.properties !== null &&
        nestedProp.properties !== undefined &&
        Object.keys(nestedProp.properties as object).length > 0;
      if (nestedHasProps) {
        collectRequiredErrors(nestedValue, nestedProp, fullPath, errors);
        if (Object.keys(errors).some((k) => k.startsWith(`${fullPath}.`))) {
          errors[fullPath] = true;
          errors[prefix] = true;
        }
      }
    }
  }
};

/** Narrows a dot-notation error map to the errors under `nestedKey`. */
export const getNestedErrorMap = (
  errorMap: Record<string, boolean> | undefined,
  nestedKey: string,
): Record<string, boolean> | undefined => {
  if (!errorMap) return undefined;
  const prefix = `${nestedKey}.`;
  const result: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(errorMap)) {
    if (k.startsWith(prefix)) result[k.slice(prefix.length)] = v;
  }
  return Object.keys(result).length > 0 ? result : undefined;
};
