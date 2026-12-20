"use client";

import { useState } from "react";

/** Options for `useControllableState()`. */
export interface UseControllableStateOptions<T> {
  /** Controlled value. When defined (`!== undefined`), state is owned by the caller. */
  value?: T | undefined;
  /** Initial value when running uncontrolled. */
  defaultValue: T;
  /** Called whenever the value changes, whether controlled or uncontrolled. */
  onValueChange?: ((value: T) => void) | undefined;
}

/**
 * Manages a value that can be either controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`).
 * Returns a `[value, setValue]` tuple matching `useState`.
 */
export const useControllableState = <T>(
  options: UseControllableStateOptions<T>,
): readonly [T, (next: T | ((previous: T) => T)) => void] => {
  const { value, defaultValue, onValueChange } = options;
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;

  const setValue = (next: T | ((previous: T) => T)): void => {
    const resolved = typeof next === "function" ? (next as (previous: T) => T)(current) : next;
    if (Object.is(resolved, current)) return;
    if (!isControlled) setUncontrolled(resolved);
    onValueChange?.(resolved);
  };

  return [current, setValue] as const;
};
