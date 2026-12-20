"use client";

import { useState } from "react";

/**
 * Returns the previous distinct value of `value`, or `undefined` on the initial render.
 * Implemented without reading refs during render so it stays safe under React 19 concurrent rendering and React Compiler.
 */
export const usePrevious = <T>(value: T): T | undefined => {
  const [state, setState] = useState<{ current: T; previous: T | undefined }>({
    current: value,
    previous: undefined,
  });

  if (!Object.is(state.current, value)) {
    setState({ current: value, previous: state.current });
  }

  return state.previous;
};
