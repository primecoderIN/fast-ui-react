"use client";

import { useId } from "react";

/**
 * The ids a form field wires between its label, its message and its hint, for a control that Base UI's Field does
 * not describe by itself (a slider, a rating, a picker's button, an input of chips). Call it once in the field,
 * outside the Controller's render function:
 *
 * - `labelId` goes to the control's `aria-labelledby` and to FieldFrame's `labelId`;
 * - `messageIds` goes to FieldFrame's `messageIds`;
 * - `describe(errorMessage, hint)` gives the control's `aria-describedby`: the message while there is one and the
 *   hint while there is one, or an empty string.
 */
export const useFieldIds = () => {
  const labelId = useId();
  const errorId = useId();
  const hintId = useId();
  return {
    labelId,
    messageIds: { error: errorId, hint: hintId },
    describe: (errorMessage: string | undefined, hint: string | undefined): string =>
      [errorMessage === undefined ? null : errorId, hint ? hintId : null].filter((id) => id !== null).join(" "),
  };
};
