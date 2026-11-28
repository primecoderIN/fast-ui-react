"use client";

import type { ReactElement, ReactNode } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import { cn } from "../../utils/cn";
import { CheckboxBox } from "../../components/Checkbox/CheckboxBox";
import { Link } from "../../components/Link/Link";

export interface ListItem {
  /** Identifies the row: `value` holds the `id`s of the chosen rows. */
  id: string;
  /** The row's main text. */
  primary: ReactNode;
  /** A line under it, in smaller type. */
  secondary?: ReactNode | undefined;
  /** At the start of the row: an Avatar, an IconTile. */
  leading?: ReactNode | undefined;
  /** At the end of the row: a StatusBadge, a menu button. It sits outside the row's own link or choice, so it can be a button. */
  trailing?: ReactNode | undefined;
  /** Makes the row a link. */
  href?: string | undefined;
  /** The app's router link, `<RouterLink to="/orders/1" />`, to render in place of the plain `<a>`. */
  render?: ReactElement | undefined;
  disabled?: boolean | undefined;
}

export interface ListProps {
  items: readonly ListItem[];
  /** Whether rows can be chosen: none (default), one (a choice, like radio buttons), or several (like checkboxes). */
  selection?: "none" | "single" | "multiple" | undefined;
  /** The `id`s of the chosen rows. For `single` it holds one at most. */
  value?: readonly string[] | undefined;
  /** Called with the `id`s of the chosen rows. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** A rule between the rows. */
  dividers?: boolean | undefined;
  /** Accessible name of the list (of the group, when rows can be chosen). */
  "aria-label": string;
  className?: string | undefined;
}

const ROW = "flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-start";

const content = (item: ListItem): ReactNode => (
  <>
    {item.leading ? <span className="inline-flex shrink-0">{item.leading}</span> : null}
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-body-sm font-medium text-fg">{item.primary}</span>
      {item.secondary ? <span className="truncate text-caption text-fg-secondary">{item.secondary}</span> : null}
    </span>
  </>
);

const EMPTY_VALUES: readonly string[] = [];

/**
 * Rows of text with an icon or avatar at the start and something at the end: contacts, files, notifications. A
 * row can be a link, or a choice (one, or several, with the arrow keys or Tab and Space). Plain, it is a list a
 * screen reader counts. For many records with columns, see DataTable.
 */
export const List = ({
  items,
  selection = "none",
  value = EMPTY_VALUES,
  onValueChange,
  dividers = true,
  "aria-label": ariaLabel,
  className,
}: ListProps) => {
  const itemClass = cn("flex items-center", dividers && "border-b border-line last:border-b-0");

  if (selection === "single") {
    return (
      <RadioGroup
        aria-label={ariaLabel}
        value={value[0] ?? ""}
        onValueChange={(next) => {
          onValueChange?.([next]);
        }}
        className={cn("m-0 flex flex-col p-0", className)}
      >
        {items.map((item) => (
          <div key={item.id} className={itemClass}>
            <Radio.Root
              value={item.id}
              disabled={item.disabled}
              className={cn(
                ROW,
                "cursor-pointer border-0 bg-transparent outline-none hover:bg-subtle data-checked:bg-primary-light data-disabled:cursor-not-allowed data-disabled:opacity-48",
                "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
              )}
            >
              {content(item)}
              <Radio.Indicator className="inline-flex shrink-0 text-primary-text [&_svg]:size-4">
                <Check aria-hidden="true" />
              </Radio.Indicator>
            </Radio.Root>
            {item.trailing ? <span className="inline-flex shrink-0 pe-3">{item.trailing}</span> : null}
          </div>
        ))}
      </RadioGroup>
    );
  }

  return (
    <ul aria-label={ariaLabel} className={cn("m-0 flex list-none flex-col p-0", className)}>
      {items.map((item) => (
        <li key={item.id} className={itemClass}>
          {selection === "multiple" ? (
            <label
              className={cn(ROW, "cursor-pointer hover:bg-subtle", item.disabled && "cursor-not-allowed opacity-48")}
            >
              <CheckboxBox
                checked={value.includes(item.id)}
                disabled={item.disabled ?? false}
                onCheckedChange={(checked) => {
                  onValueChange?.(checked ? [...value, item.id] : value.filter((id) => id !== item.id));
                }}
              />
              {content(item)}
            </label>
          ) : item.href || item.render ? (
            <Link
              tone="inherit"
              underline="hover"
              {...(item.href ? { href: item.href } : {})}
              {...(item.render ? { render: item.render } : {})}
              className={cn(ROW, "font-normal no-underline hover:bg-subtle hover:no-underline")}
            >
              {content(item)}
            </Link>
          ) : (
            <div className={ROW}>{content(item)}</div>
          )}
          {item.trailing ? <span className="inline-flex shrink-0 pe-3">{item.trailing}</span> : null}
        </li>
      ))}
    </ul>
  );
};
