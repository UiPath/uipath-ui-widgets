import { useRef } from "react";

/**
 * Combines the validity of several child fields into one, so fixing one child
 * doesn't clear the error while another is still invalid.
 */
export const useInvalidFields = (onChange?: (hasInvalid: boolean) => void) => {
  const invalid = useRef(new Set<string | number>());

  return (field: string | number, isInvalid: boolean) => {
    if (isInvalid) invalid.current.add(field);
    else invalid.current.delete(field);
    onChange?.(invalid.current.size > 0);
  };
};
