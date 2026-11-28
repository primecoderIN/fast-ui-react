"use client";

import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface KbdProps {
  /** The key as the person reads it: "Ctrl", "Esc", "K", "⌘". */
  children: ReactNode;
  className?: string | undefined;
}

/**
 * A keyboard key, drawn as a small key cap: "Press <Kbd>Esc</Kbd> to close". It is a `<kbd>`, so a screen reader
 * knows it is a key. For a combination write one per key, `<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>`.
 */
export const Kbd = ({ children, className }: KbdProps) => (
  <kbd
    className={cn(
      "inline-flex min-w-5 items-center justify-center rounded-sm border border-b-2 border-line bg-subtle px-1.5 py-0.5 font-mono text-tiny leading-[1.25] font-medium text-fg-body",
      className,
    )}
  >
    {children}
  </kbd>
);
