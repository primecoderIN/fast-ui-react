import type { Ref } from "react";

/** Assigns a value to either a callback ref or a mutable ref object. */
export const assignRef = <T>(ref: Ref<T> | undefined, value: T | null): void => {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
};
