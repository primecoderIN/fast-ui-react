"use client";

import { useState } from "react";

/**
 * Toggles a boolean value (`false` by default) or cycles through an ordered list of values.
 * Passing an explicit value to the setter switches directly to it.
 */
export function useToggle(initialValue?: boolean): readonly [boolean, (value?: boolean) => void];
export function useToggle<T>(options: readonly [T, ...T[]]): readonly [T, (value?: T) => void];
export function useToggle<T = boolean>(
  optionsOrInitial: boolean | readonly [T, ...T[]] = false,
): readonly [T, (value?: T) => void] {
  const isOptionsList = Array.isArray(optionsOrInitial);
  const options = isOptionsList
    ? (optionsOrInitial as readonly [T, ...T[]])
    : ([Boolean(optionsOrInitial), !optionsOrInitial] as unknown as readonly [T, ...T[]]);

  const [value, setValue] = useState<T>(options[0]);

  const toggle = (nextValue?: T): void => {
    if (nextValue !== undefined) {
      setValue(nextValue);
      return;
    }
    setValue((current) => {
      const index = options.findIndex((item) => Object.is(item, current));
      const nextIndex = index === -1 ? 0 : (index + 1) % options.length;
      return options[nextIndex] ?? options[0];
    });
  };

  return [value, toggle] as const;
}
