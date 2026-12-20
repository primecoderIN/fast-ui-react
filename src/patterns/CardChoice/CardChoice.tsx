"use client";

import { useId, type ReactNode, type Ref } from "react";
import { Checkbox } from "@base-ui/react/checkbox";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import { checkboxBox } from "../../components/Checkbox/CheckboxBox";
import { cn } from "../../utils/cn";

export interface CardChoiceOption {
  /** Stable identifier submitted and reported through `value` / `onValueChange`. */
  value: string;
  /** Primary option heading shown inside the card. */
  title: string;
  /** Optional supporting copy beneath the title. */
  description?: string | undefined;
  /** Optional leading icon or graphic. */
  icon?: ReactNode | undefined;
  /** Optional trailing metadata, such as a price (`"$29/mo"`) or `StatusBadge`. */
  badge?: ReactNode | undefined;
  /** Disables only this card option. */
  disabled?: boolean | undefined;
}

interface CardChoiceBaseProps {
  /** Options rendered as selectable cards, in display order. */
  options: readonly CardChoiceOption[];
  /** Number of grid columns on wider screens (`1`, `2`, or `3`). Defaults to `1`. */
  columns?: 1 | 2 | 3 | undefined;
  /** Disables all cards in the group. */
  disabled?: boolean | undefined;
  /** Draws invalid border styling on unselected cards. */
  invalid?: boolean | undefined;
  /** Marks single-choice radio groups as required for assistive technology. */
  required?: boolean | undefined;
  /** Field name for native form submission. */
  name?: string | undefined;
  /** Accessible name of the group when no external label is linked. */
  "aria-label"?: string | undefined;
  /** Id of an external label element naming the group (used inside a FieldFrame). */
  "aria-labelledby"?: string | undefined;
  /** Ids of description or error elements describing the group. */
  "aria-describedby"?: string | undefined;
  /** Called when focus leaves any option. */
  onBlur?: (() => void) | undefined;
  /** Ref attached to the group's input for focus-on-error support. */
  inputRef?: Ref<HTMLInputElement> | undefined;
  /** Extra classes for the outer grid container. */
  className?: string | undefined;
}

export interface CardChoiceSingleProps extends CardChoiceBaseProps {
  /** Single selection rendered as a Base UI RadioGroup (default). */
  multiple?: false | undefined;
  /** Selected option's `value`, or `""` for none. */
  value: string;
  /** Called with the newly selected option's `value`. */
  onValueChange: (value: string) => void;
}

export interface CardChoiceMultipleProps extends CardChoiceBaseProps {
  /** Multiple selection rendered as a Base UI CheckboxGroup. */
  multiple: true;
  /** Array of selected option `value`s. */
  value: readonly string[];
  /** Called with the updated array of selected `value`s. */
  onValueChange: (value: string[]) => void;
}

export type CardChoiceProps = CardChoiceSingleProps | CardChoiceMultipleProps;

const COLUMNS: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
};

const CARD_BASE = cn(
  "group/card relative flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-4 text-start transition-[border-color,background-color,box-shadow] duration-150 ease-standard select-none",
  "hover:border-primary/60 hover:bg-subtle/40",
  "data-checked:border-primary data-checked:bg-primary-pale data-checked:ring-1 data-checked:ring-primary",
  "data-invalid:not-data-checked:border-error-solid",
  "has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-page",
  "data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-subtle data-disabled:opacity-55 data-disabled:hover:border-line",
);

const RADIO = cn(
  "group/radio mt-0.5 box-border inline-flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-line-strong bg-surface p-0 outline-none",
  "transition-colors duration-150 ease-standard",
  "not-data-disabled:data-checked:border-primary",
  "data-disabled:border-line data-disabled:bg-subtle",
);

const RADIO_DOT = "size-2 rounded-full bg-primary group-data-disabled/radio:bg-fg-disabled";

const renderCardBody = (option: CardChoiceOption, labelId: string) => (
  <>
    {option.icon ? (
      <span aria-hidden="true" className="mt-0.5 inline-flex shrink-0 text-primary-text [&_svg]:size-5">
        {option.icon}
      </span>
    ) : null}
    <span id={labelId} className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-body-sm font-semibold text-fg">{option.title}</span>
        {option.badge ? <span className="shrink-0 text-caption font-semibold text-fg">{option.badge}</span> : null}
      </span>
      {option.description ? (
        <span className="text-caption font-normal text-fg-secondary">{option.description}</span>
      ) : null}
    </span>
  </>
);

/**
 * Selectable option cards for plans, shipping methods or feature choices: each card shows a title, optional
 * description, icon and trailing badge. Single-choice mode uses Base UI RadioGroup (arrow keys move and choose);
 * `multiple` mode uses Base UI CheckboxGroup (Tab and Space toggle each card). Bound to react-hook-form, it is
 * FormCardChoiceField.
 */
export const CardChoice = (props: CardChoiceProps) => {
  const {
    options,
    columns = 1,
    disabled = false,
    invalid = false,
    required = false,
    name,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    onBlur,
    inputRef,
    className,
  } = props;

  const groupId = useId();
  const gridClass = cn("grid gap-3", COLUMNS[columns], className);
  const a11yProps = {
    ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
    ...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {}),
    ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}),
  };

  if (props.multiple) {
    return (
      <CheckboxGroup
        value={[...props.value]}
        onValueChange={(next) => {
          props.onValueChange(next);
        }}
        disabled={disabled}
        role="group"
        className={gridClass}
        {...a11yProps}
      >
        {options.map((option, index) => {
          const isDisabled = disabled || option.disabled === true;
          const isChecked = props.value.includes(option.value);
          const optionLabelId = `${groupId}-opt-${String(index)}`;
          return (
            <label
              key={option.value}
              data-checked={isChecked ? "" : undefined}
              data-disabled={isDisabled ? "" : undefined}
              data-invalid={invalid ? "" : undefined}
              className={CARD_BASE}
            >
              <Checkbox.Root
                value={option.value}
                disabled={isDisabled}
                aria-labelledby={optionLabelId}
                {...(name ? { name } : {})}
                className={cn(
                  checkboxBox({ size: "medium" }),
                  "mt-0.5 focus-visible:ring-0 focus-visible:ring-offset-0",
                )}
                onBlur={onBlur}
                {...(index === 0 && inputRef ? { inputRef } : {})}
              >
                <Checkbox.Indicator render={<Check aria-hidden="true" />} />
              </Checkbox.Root>
              {renderCardBody(option, optionLabelId)}
            </label>
          );
        })}
      </CheckboxGroup>
    );
  }

  return (
    <RadioGroup
      value={props.value}
      onValueChange={(next) => {
        props.onValueChange(next);
      }}
      disabled={disabled}
      {...(name ? { name } : {})}
      {...(inputRef ? { inputRef } : {})}
      aria-required={required || undefined}
      className={gridClass}
      {...a11yProps}
    >
      {options.map((option, index) => {
        const isDisabled = disabled || option.disabled === true;
        const isChecked = props.value === option.value;
        const optionLabelId = `${groupId}-opt-${String(index)}`;
        return (
          <label
            key={option.value}
            data-checked={isChecked ? "" : undefined}
            data-disabled={isDisabled ? "" : undefined}
            data-invalid={invalid ? "" : undefined}
            className={CARD_BASE}
          >
            <Radio.Root
              value={option.value}
              disabled={isDisabled}
              aria-labelledby={optionLabelId}
              className={RADIO}
              onBlur={onBlur}
            >
              <Radio.Indicator className={RADIO_DOT} />
            </Radio.Root>
            {renderCardBody(option, optionLabelId)}
          </label>
        );
      })}
    </RadioGroup>
  );
};
