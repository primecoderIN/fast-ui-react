"use client";

import { forwardRef, useId, useState, type ReactNode } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl, fieldInput } from "../FormField/field-styles";

export interface TreeSelectOption {
  id: string;
  label: string;
  /** Falsy for a root. A parent that is not in `options` makes its children roots too. */
  parentId?: string | null | undefined;
}

export interface TreeSelectProps {
  options: readonly TreeSelectOption[];
  value: string | null;
  onValueChange: (id: string) => void;
  onBlur?: (() => void) | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  /** Draws the box red and marks the input invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the input required for assistive technology; the label shows the asterisk. */
  required?: boolean | undefined;
  /** Shown when the typed text matches nothing. */
  noMatchesLabel: string;
  /**
   * The number of options listed for the typed text, parents kept for a matching child included, as a screen reader
   * announces it (politely, as it changes): `(count) => `${count} results``. Nothing is announced if omitted.
   */
  resultsLabel?: ((count: number) => string) | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** A decorative icon at the start of the box. */
  contentBefore?: ReactNode | undefined;
  /** For a `<label htmlFor>` that names the input. */
  id?: string | undefined;
  /**
   * The accessible name of the input and of its list of options, for a combobox with no label element of its
   * own. Give this or `aria-labelledby`: a `<label htmlFor>` alone names the input but not the list.
   */
  "aria-label"?: string | undefined;
  /** The id of the element that names the input and its list of options, such as a field's label. */
  "aria-labelledby"?: string | undefined;
}

interface VisibleOption {
  option: TreeSelectOption;
  isChild: boolean;
}

/**
 * A searchable single-select for two-level lists such as an organization and
 * its departments. Children are listed indented beneath their parent, and each
 * child's option is described by its parent's name, so a screen reader that
 * reads the options one by one says which parent a child is under. Typing
 * keeps a parent that matches itself or through any child, and shows all of a
 * matching parent's children, or only the matching children otherwise.
 */
export const TreeSelect = forwardRef<HTMLInputElement, TreeSelectProps>(
  (
    {
      options,
      value,
      onValueChange: onChange,
      onBlur,
      placeholder,
      disabled = false,
      invalid = false,
      required = false,
      noMatchesLabel,
      resultsLabel,
      size = "medium",
      contentBefore,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    },
    ref,
  ) => {
    // null means "show the selected option's label"; a string is what the user is typing.
    const [typed, setTyped] = useState<string | null>(null);
    // The id of an option's label, by the option's id: a child's option points at its parent's label.
    const baseId = useId();
    const positions = new Map(options.map((option, at) => [option.id, at]));
    const labelIdOf = (optionId: string) => `${baseId}-${String(positions.get(optionId) ?? -1)}`;

    // Two levels: a root, and the options whose parent is a root. An option that would fit neither (its parent
    // is itself a child, or the parents form a loop) is listed as a root, so no option silently disappears.
    const ids = new Set(options.map((option) => option.id));
    const hasNoParent = (option: TreeSelectOption) => !option.parentId || !ids.has(option.parentId);
    const topIds = new Set(options.filter(hasNoParent).map((option) => option.id));

    const childrenByParent = new Map<string, TreeSelectOption[]>();
    const roots: TreeSelectOption[] = [];
    for (const option of options) {
      if (option.parentId && !hasNoParent(option) && topIds.has(option.parentId) && option.parentId !== option.id) {
        const siblings = childrenByParent.get(option.parentId);
        if (siblings) siblings.push(option);
        else childrenByParent.set(option.parentId, [option]);
      } else {
        roots.push(option);
      }
    }

    const query = (typed ?? "").trim().toLowerCase();
    const matches = (option: TreeSelectOption) => option.label.toLowerCase().includes(query);
    const visible: VisibleOption[] = [];
    for (const root of roots) {
      const children = childrenByParent.get(root.id) ?? [];
      if (!query) {
        visible.push({ option: root, isChild: false });
        for (const option of children) visible.push({ option, isChild: true });
        continue;
      }

      const rootMatches = matches(root);
      const shownChildren = rootMatches ? children : children.filter(matches);
      if (!rootMatches && shownChildren.length === 0) continue;

      visible.push({ option: root, isChild: false });
      for (const option of shownChildren) visible.push({ option, isChild: true });
    }

    const visibleOptions = visible.map((entry) => entry.option);
    const childIds = new Set(visible.filter((entry) => entry.isChild).map((entry) => entry.option.id));
    const selected = options.find((option) => option.id === value) ?? null;

    return (
      <Combobox.Root
        // The list is already filtered here, by the rules above, so Base UI's own filter is off.
        items={visibleOptions}
        filter={null}
        value={selected}
        onValueChange={(next) => {
          if (next) onChange(next.id);
        }}
        inputValue={typed ?? selected?.label ?? ""}
        onInputValueChange={(next, details) => {
          // Selecting an item also rewrites the input to its label; only typing is a query.
          if (details.reason === "input-change") setTyped(next);
        }}
        onOpenChange={(open) => {
          if (!open) setTyped(null);
        }}
        itemToStringLabel={(option) => option.label}
        isItemEqualToValue={(a, b) => a.id === b.id}
        disabled={disabled}
      >
        <Combobox.InputGroup
          className={fieldControl({ size })}
          data-invalid={invalid || undefined}
          data-disabled={disabled || undefined}
        >
          {contentBefore}
          <Combobox.Input
            ref={ref}
            id={id}
            // Set only when given: Base UI merges these over a Field's own, and undefined would clear the
            // label and invalid state a FormTreeSelectField supplies.
            {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
            {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
            {...(invalid ? { "aria-invalid": true } : {})}
            aria-required={required || undefined}
            className={fieldInput}
            placeholder={placeholder}
            // The input shows the chosen label; select it so typing replaces it instead of extending it.
            onFocus={(event) => {
              event.currentTarget.select();
            }}
            onBlur={onBlur}
          />
          {/* A mouse affordance only: the input is the keyboard and screen reader control. */}
          <Combobox.Trigger
            className="-me-1 inline-flex w-6 shrink-0 cursor-pointer items-center justify-center self-stretch border-0 bg-transparent p-0 text-fg-secondary outline-none disabled:cursor-not-allowed [&_svg]:size-3.5"
            aria-hidden="true"
            tabIndex={-1}
          >
            <ChevronDown />
          </Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner className={popup.positioner} sideOffset={4}>
            <Combobox.Popup className={cn(popup.popup, "min-w-(--anchor-width)")}>
              {resultsLabel === undefined ? null : (
                <Combobox.Status className="sr-only">{resultsLabel(visibleOptions.length)}</Combobox.Status>
              )}
              <Combobox.Empty className="px-2 py-1.5 text-body-sm text-fg-secondary empty:hidden">
                {noMatchesLabel}
              </Combobox.Empty>
              {/* The list of options takes the input's name, so it is announced as the field's. */}
              <Combobox.List
                {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
                {...(ariaLabel && !ariaLabelledBy ? { "aria-label": ariaLabel } : {})}
              >
                {(option: TreeSelectOption) => (
                  <Combobox.Item
                    key={option.id}
                    value={option}
                    className={cn(popup.item, childIds.has(option.id) && "ps-6")}
                    // The indent shows the parent on screen; the description says it. A child is always listed
                    // after its parent, so the label it points at is there.
                    {...(childIds.has(option.id) && option.parentId
                      ? { "aria-describedby": labelIdOf(option.parentId) }
                      : {})}
                  >
                    <span className={popup.indicator}>
                      <Combobox.ItemIndicator>
                        <Check aria-hidden="true" />
                      </Combobox.ItemIndicator>
                    </span>
                    <span id={labelIdOf(option.id)}>{option.label}</span>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    );
  },
);

TreeSelect.displayName = "TreeSelect";
