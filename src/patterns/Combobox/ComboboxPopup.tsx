"use client";

import type { ComponentProps } from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";

/** The names a list of options takes from the control that opens it. */
export interface ComboboxListNaming {
  "aria-label"?: string | undefined;
  "aria-labelledby"?: string | undefined;
}

interface ComboboxPopupProps {
  /** Shown when the typed text matches nothing. Without it the box is hidden while nothing matches. */
  noMatchesLabel?: string | undefined;
  /** The number of options the typed text matches, as a screen reader announces it. Nothing is announced without it. */
  resultsLabel?: ((count: number) => string) | undefined;
  /** The list of options is announced under the same name as the input that opens it. */
  naming: ComboboxListNaming;
  /** The options: a function of one option, rendered for each of those the typed text matches. */
  children: ComponentProps<typeof BaseCombobox.List>["children"];
}

/** The number of options the typed text matches, in a polite status: read inside the root, which filters them. */
const ResultCount = ({ label }: { label: (count: number) => string }) => {
  const count = BaseCombobox.useFilteredItems().length;
  return <BaseCombobox.Status className="sr-only">{label(count)}</BaseCombobox.Status>;
};

/**
 * The floating list that Combobox, MultiSelect and Autocomplete share: Base UI's portal, positioner and popup
 * around the list of options, as wide as the box that opens it. Base UI's Autocomplete is built on the same
 * parts, so it works inside either root.
 */
export const ComboboxPopup = ({ noMatchesLabel, resultsLabel, naming, children }: ComboboxPopupProps) => (
  <BaseCombobox.Portal>
    <BaseCombobox.Positioner className={popup.positioner} sideOffset={4}>
      <BaseCombobox.Popup
        // With no text for "no match" an empty list has nothing to show: hide the box instead of drawing it empty.
        className={cn(
          popup.popup,
          "min-w-(--anchor-width)",
          noMatchesLabel === undefined && "has-[[data-empty]]:hidden",
        )}
      >
        {resultsLabel === undefined ? null : <ResultCount label={resultsLabel} />}
        {noMatchesLabel === undefined ? null : (
          <BaseCombobox.Empty className="px-2 py-1.5 text-body-sm text-fg-secondary empty:hidden">
            {noMatchesLabel}
          </BaseCombobox.Empty>
        )}
        <BaseCombobox.List
          {...(naming["aria-labelledby"] ? { "aria-labelledby": naming["aria-labelledby"] } : {})}
          {...(naming["aria-label"] && !naming["aria-labelledby"] ? { "aria-label": naming["aria-label"] } : {})}
        >
          {children}
        </BaseCombobox.List>
      </BaseCombobox.Popup>
    </BaseCombobox.Positioner>
  </BaseCombobox.Portal>
);
