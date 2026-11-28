"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { UserRound } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/**
 * A disc with a person's initials. "solid" is the teal disc with dark initials
 * (the dark-on-teal pairing, never white); "soft" is Figma's list avatar, the
 * light teal with teal initials. Sizes 24, 30, 32, 38 and 40px.
 */
const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full leading-none font-semibold select-none",
  {
    variants: {
      tone: {
        solid: "bg-primary text-on-primary",
        soft: "bg-primary-light text-primary-text",
      },
      size: {
        24: "size-6 text-micro",
        30: "size-7.5 text-caption",
        32: "size-8 text-caption",
        38: "size-9.5 text-caption",
        40: "size-10 text-body",
      },
    },
    defaultVariants: { tone: "solid", size: 32 },
  },
);

export type AvatarSize = 24 | 30 | 32 | 38 | 40;

export interface AvatarProps {
  /** The person's name; the initials of its first and last word are shown. */
  name?: string | undefined;
  size?: AvatarSize | undefined;
  tone?: "solid" | "soft" | undefined;
  className?: string | undefined;
}

// The first character, not the first UTF-16 unit: a name that starts outside the Basic Multilingual Plane
// (some Japanese surnames, an emoji) would otherwise give half a character.
const initialOf = (word: string | undefined): string => (word ? (Array.from(word)[0] ?? "") : "");

/** The initials of a name's first and last words, e.g. "Jane Ann Doe" → "JD". */
export const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = initialOf(words[0]);
  const last = words.length > 1 ? initialOf(words[words.length - 1]) : "";
  return (first + last).toUpperCase();
};

/** A round badge with a person's initials, or a generic person when there is no name. Decorative. */
export const Avatar = ({ name = "", size = 32, tone = "solid", className }: AvatarProps) => {
  const initials = getInitials(name);

  return (
    <BaseAvatar.Root className={cn(avatarVariants({ size, tone }), className)} aria-hidden="true">
      <BaseAvatar.Fallback className="inline-flex size-full items-center justify-center [&>svg]:size-[1.25em]">
        {initials || <UserRound />}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
};
