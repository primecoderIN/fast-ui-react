"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { Popover } from "@base-ui/react/popover";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl } from "../FormField/field-styles";

export interface CascaderOption {
  /** Identifies the option among its neighbours: `value` is the path of these. */
  value: string;
  label: string;
  /** Makes the option a step on the way: choosing it opens a column of these. */
  children?: readonly CascaderOption[] | undefined;
  disabled?: boolean | undefined;
}

/** The texts of the cascader. The design system has no i18n, so the caller supplies them. */
export interface CascaderLabels {
  /** The button's accessible name and the panel's, e.g. "Choose a location". */
  choose: string;
  /** Names the column of a level, from 1: `(n) => `Level ${n}``. */
  column: (level: number) => string;
}

export interface CascaderProps {
  options: readonly CascaderOption[];
  /** The path to the chosen option: the `value` of each step, from the first column to the last. Empty for none. */
  value: readonly string[];
  /** Called with the path when a last step (an option with no children) is chosen. */
  onValueChange: (value: string[]) => void;
  labels: CascaderLabels;
  /** Shown on the button while nothing is chosen. `labels.choose` if omitted. */
  placeholder?: string | undefined;
  /** Written between the labels of the path on the button. Default " / ". */
  separator?: string | undefined;
  disabled?: boolean | undefined;
  /**
   * Draws the red border. A button cannot carry aria-invalid, so the field is announced as invalid through its
   * message, which `aria-describedby` ties to it.
   */
  invalid?: boolean | undefined;
  size?: FieldSize | undefined;
  id?: string | undefined;
  /** What names the field when there is no visible label. */
  "aria-label"?: string | undefined;
  /** The id of the element that is the field's label; the chosen path is added to the name. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  triggerRef?: Ref<HTMLButtonElement> | undefined;
  /** The cascader was left: the panel closed, or focus moved off the button while closed. */
  onBlur?: (() => void) | undefined;
}

/** The options of each column of the open path: the first column, then the children of each step taken. */
const columnsOf = (
  options: readonly CascaderOption[],
  path: readonly string[],
): readonly (readonly CascaderOption[])[] => {
  const columns: (readonly CascaderOption[])[] = [options];
  let level: readonly CascaderOption[] = options;
  for (const step of path) {
    const found = level.find((option) => option.value === step);
    if (!found?.children) break;
    columns.push(found.children);
    level = found.children;
  }
  return columns;
};

/** The labels along a path, as far as it exists in the options. */
const labelsOf = (options: readonly CascaderOption[], path: readonly string[]): string[] => {
  const labels: string[] = [];
  let level: readonly CascaderOption[] | undefined = options;
  for (const step of path) {
    const found: CascaderOption | undefined = level?.find((option) => option.value === step);
    if (!found) break;
    labels.push(found.label);
    level = found.children;
  }
  return labels;
};

/**
 * Choosing through levels: a country, then a region, then a city. A button shows the chosen path and opens columns,
 * one for each level; choosing a step opens its children beside it, and choosing a last step ends the choice. In
 * the columns the up and down keys move, the key toward the end edge opens a step and goes in, the key toward the
 * start edge goes back out, and Enter chooses. For a list of one level, see Combobox.
 */
export const Cascader = ({
  options,
  value,
  onValueChange,
  labels,
  placeholder,
  separator = " / ",
  disabled = false,
  invalid = false,
  size = "medium",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  triggerRef,
  onBlur,
}: CascaderProps) => {
  const [open, setOpen] = useState(false);
  const valueId = useId();
  const isOpen = open && !disabled;
  const text = labelsOf(options, value).join(separator);
  const shown = text === "" ? (placeholder ?? labels.choose) : text;
  // The path is the button's text, so a label alone would hide it from a screen reader: name it with both.
  const nameProps = ariaLabelledBy
    ? { "aria-labelledby": `${ariaLabelledBy} ${valueId}` }
    : { "aria-label": `${ariaLabel ?? labels.choose}: ${shown}` };

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <Popover.Trigger
        ref={triggerRef}
        {...(id ? { id } : {})}
        disabled={disabled}
        {...nameProps}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        className={cn(fieldControl({ size }), "cursor-pointer justify-between data-popup-open:border-primary-active")}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        onBlur={() => {
          if (!isOpen) onBlur?.();
        }}
      >
        <span id={valueId} className={cn("min-w-0 flex-1 truncate text-start", text === "" && "text-fg-tertiary")}>
          {shown}
        </span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-fg-secondary" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={popup.positioner} align="start" sideOffset={4} collisionPadding={8}>
          <Popover.Popup aria-label={labels.choose} className={cn(popup.popup, "p-0")}>
            <Columns
              options={options}
              value={value}
              labels={labels}
              onChoose={(path) => {
                onValueChange(path);
                setOpen(false);
                onBlur?.();
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

interface ColumnsProps {
  options: readonly CascaderOption[];
  value: readonly string[];
  labels: CascaderLabels;
  onChoose: (path: string[]) => void;
}

/** The columns of an open cascader. Mounted when it opens, so it starts from the chosen path. */
const Columns = ({ options, value, labels, onChoose }: ColumnsProps) => {
  const direction = useDirection();
  const [path, setPath] = useState<readonly string[]>(value);
  const [focus, setFocus] = useState<{ level: number; value: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  const columns = columnsOf(options, path);

  // The option in the tab order: the one the keys last reached, else the one in the path at the deepest column.
  const tabLevel = focus?.level ?? columns.length - 1;
  const tabValue = focus?.value ?? path[tabLevel] ?? columns[tabLevel]?.find((option) => !option.disabled)?.value;

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    root.current?.querySelector<HTMLElement>("[data-tab-stop]")?.focus();
  });

  // Focus goes to the chosen option when the panel opens, as a menu's does.
  useEffect(() => {
    root.current?.querySelector<HTMLElement>("[data-tab-stop]")?.focus();
  }, []);

  const reach = (level: number, to: string) => {
    shouldFocus.current = true;
    setFocus({ level, value: to });
  };

  const choose = (level: number, option: CascaderOption) => {
    if (option.disabled) return;
    const next = [...path.slice(0, level), option.value];
    if (option.children) {
      setPath(next);
      reach(level, option.value);
    } else onChoose(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-level]");
    const level = Number(target?.dataset["level"]);
    const at = target?.dataset["optionValue"];
    const column = columns[level];
    const option = column?.find((candidate) => candidate.value === at);
    if (!column || !option) return;
    const enabled = column.filter((candidate) => !candidate.disabled);
    const index = enabled.findIndex((candidate) => candidate.value === option.value);
    const end = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const start = direction === "rtl" ? "ArrowRight" : "ArrowLeft";

    if (event.key === "ArrowDown") {
      const next = enabled[index + 1];
      if (next) reach(level, next.value);
    } else if (event.key === "ArrowUp") {
      const previous = enabled[index - 1];
      if (previous) reach(level, previous.value);
    } else if (event.key === "Home") {
      const first = enabled[0];
      if (first) reach(level, first.value);
    } else if (event.key === "End") {
      const last = enabled[enabled.length - 1];
      if (last) reach(level, last.value);
    } else if (event.key === end) {
      if (!option.children || option.disabled) return;
      const next = [...path.slice(0, level), option.value];
      setPath(next);
      const first = option.children.find((candidate) => !candidate.disabled);
      if (first) reach(level + 1, first.value);
    } else if (event.key === start) {
      if (level === 0) return;
      const parent = path[level - 1];
      if (parent === undefined) return;
      setPath(path.slice(0, level));
      reach(level - 1, parent);
    } else if (event.key === "Enter" || event.key === " ") {
      choose(level, option);
    } else return;
    event.preventDefault();
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- delegates keyboard navigation across child roving-tabindex listbox columns
    <div ref={root} className="flex divide-x divide-line" onKeyDown={onKeyDown}>
      {columns.map((column, level) => (
        <ul
          key={`level-${String(level)}`}
          role="listbox"
          aria-label={labels.column(level + 1)}
          className="m-0 max-h-64 min-w-44 list-none overflow-y-auto p-1.5"
        >
          {column.map((option) => {
            const inPath = path[level] === option.value;
            const isTab = level === tabLevel && option.value === tabValue;
            return (
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- keyboard navigation is handled on the parent columns container
              <li
                key={option.value}
                role="option"
                aria-selected={inPath}
                aria-disabled={option.disabled || undefined}
                data-level={level}
                data-option-value={option.value}
                tabIndex={isTab ? 0 : -1}
                {...(isTab ? { "data-tab-stop": "" } : {})}
                {...(inPath ? { "data-highlighted": "" } : {})}
                className={cn(
                  popup.item,
                  "cursor-pointer justify-between",
                  inPath && "font-medium",
                  option.disabled && "cursor-not-allowed opacity-48",
                )}
                onClick={() => {
                  choose(level, option);
                }}
              >
                <span className="min-w-0 truncate">{option.label}</span>
                {option.children ? (
                  <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-fg-secondary rtl:rotate-180" />
                ) : null}
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
};
