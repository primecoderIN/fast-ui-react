"use client";

import { cva } from "class-variance-authority";
import { Avatar, type AvatarSize } from "../Avatar/Avatar";
import { cn } from "../../utils/cn";

export interface AvatarGroupItem {
  /** Optional stable key; falls back to the item's index when omitted. */
  id?: string | undefined;
  /** The person's name, passed to `Avatar` to derive initials. */
  name: string;
  /** Overrides the group's default tone for this avatar. */
  tone?: "solid" | "soft" | undefined;
}

const overflowVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-fg-secondary tabular-nums ring-2 ring-surface select-none",
  {
    variants: {
      size: {
        24: "size-6 text-micro",
        30: "size-7.5 text-tiny",
        32: "size-8 text-tiny",
        38: "size-9.5 text-caption",
        40: "size-10 text-caption",
      },
    },
    defaultVariants: { size: 32 },
  },
);

const OVERLAP: Record<AvatarSize, string> = {
  24: "[&>*:not(:first-child)]:-ms-1.5",
  30: "[&>*:not(:first-child)]:-ms-2",
  32: "[&>*:not(:first-child)]:-ms-2",
  38: "[&>*:not(:first-child)]:-ms-2.5",
  40: "[&>*:not(:first-child)]:-ms-2.5",
};

export interface AvatarGroupProps {
  /** The people in the group, in display order. */
  items: readonly AvatarGroupItem[];
  /** Maximum avatars drawn before collapsing the rest into a `+N` counter. Defaults to `4`. */
  max?: number | undefined;
  /** Diameter of every avatar in the group. Defaults to `32`. */
  size?: AvatarSize | undefined;
  /** Default tone for avatars that do not specify their own. Defaults to `"solid"`. */
  tone?: "solid" | "soft" | undefined;
  /** Accessible name of the group, e.g. "Assigned to 6 team members". Omit when the names are already in text beside it. */
  "aria-label"?: string | undefined;
  /** Accessible name for the overflow pill, e.g. `(count) => `${count} more members``. */
  overflowLabel?: ((count: number) => string) | undefined;
  className?: string | undefined;
}

/**
 * Overlapping avatars with a `+N` counter when more people belong to the group than fit inside `max`. Uses logical
 * negative margins so the stack runs in the page's reading direction.
 */
export const AvatarGroup = ({
  items,
  max = 4,
  size = 32,
  tone = "solid",
  "aria-label": ariaLabel,
  overflowLabel,
  className,
}: AvatarGroupProps) => {
  const limit = Number.isFinite(max) && max >= 0 ? Math.floor(max) : 4;
  const visible = items.slice(0, limit);
  const overflow = Math.max(0, items.length - visible.length);

  return (
    <div
      role={ariaLabel ? "group" : undefined}
      aria-label={ariaLabel}
      className={cn("inline-flex items-center", OVERLAP[size], className)}
    >
      {visible.map((item, index) => (
        <Avatar
          key={item.id ?? `${item.name}-${String(index)}`}
          name={item.name}
          size={size}
          tone={item.tone ?? tone}
          className="ring-2 ring-surface"
        />
      ))}
      {overflow > 0 ? (
        <span className={overflowVariants({ size })}>
          <span aria-hidden="true">+{overflow}</span>
          {overflowLabel ? <span className="sr-only">{overflowLabel(overflow)}</span> : null}
        </span>
      ) : null}
    </div>
  );
};
