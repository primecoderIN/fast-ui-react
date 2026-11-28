"use client";

import type { ComponentPropsWithoutRef, ReactElement } from "react";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "../../utils/cn";

export interface LinkProps extends ComponentPropsWithoutRef<"a"> {
  /** "brand" (default) is teal text; "inherit" takes the colour of the text around it. */
  tone?: "brand" | "inherit" | undefined;
  /** When the underline shows: on hover and focus (default), or always. Links inside a paragraph should always. */
  underline?: "hover" | "always" | undefined;
  /**
   * Render another element in place of the `<a>`, with this link's look and props: the app's router link,
   * `render={<RouterLink to="/orders" />}`. The element keeps its own `href` or `to`.
   */
  render?: ReactElement | undefined;
}

/**
 * Text that goes somewhere. A plain `<a>` by default; with `render` it is the app's router link, so navigation
 * stays on the router and the look stays here. Its text, not colour alone, says it is a link: it is underlined
 * on hover and focus.
 */
export const Link = ({ tone = "brand", underline = "hover", className, render, ...props }: LinkProps) =>
  useRender({
    defaultTagName: "a",
    render,
    props: {
      ...props,
      className: cn(
        "cursor-pointer rounded-sm font-medium outline-none",
        tone === "brand"
          ? "text-primary-text hover:text-primary-text-hover active:text-primary-text-pressed"
          : "text-inherit",
        underline === "always"
          ? "underline underline-offset-2"
          : "hover:underline hover:underline-offset-2 focus-visible:underline",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
        className,
      ),
    },
  });
