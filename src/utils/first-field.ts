/**
 * The first field a person would type into or pick from inside `container`: a
 * text box, a text area or a select/combobox trigger. Skips the hidden inputs
 * Base UI pairs with its checkboxes, radios and selects (they carry
 * tabindex="-1"). Dialogs and drawers open with the cursor here, as Figma's
 * do; with no field the caller falls back to the default focus.
 */
export const findFirstField = (container: HTMLElement | null): HTMLElement | null =>
  container?.querySelector<HTMLElement>(
    'input:not([type="hidden"]):not([tabindex="-1"]):not(:disabled), textarea:not(:disabled), [role="combobox"]:not([data-disabled])',
  ) ?? null;
