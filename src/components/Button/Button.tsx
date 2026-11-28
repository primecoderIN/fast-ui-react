"use client";

import { forwardRef, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { Spinner } from "../Spinner/Spinner";

/**
 * The variants, as the Figma file names its buttons (`.button-*`):
 *   primary     button-primary    the teal fill with a soft teal glow; once per view, for the main action
 *   secondary   button-secondary  white with a grey border, teal on hover: Cancel, Filters, and the default
 *   subtle      button-ghost      no chrome until hovered: quiet actions in a toolbar
 *   destructive button-danger     red fill
 *   icon        the row-menu dots, a dialog's close: a glyph that tints teal on hover (give it no children)
 * and two more, which Figma's button set does not name:
 *   outline     teal outline and teal text
 *   tertiary    teal text, underlined on hover
 *
 * Sizes: medium is Figma's 42px button (`padding: 0 16px`, 13px semibold, 17px
 * icons, 8px apart); small is 30px, large 48px. An icon-only button is a square
 * of the same height (the 42px back button, the 30px row-menu dots). Every
 * variant dims to 48% when disabled, as in the file.
 */
const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent font-semibold whitespace-nowrap select-none",
    "transition-[color,background-color,border-color,box-shadow,translate] duration-200 ease-standard",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none",
    "data-disabled:cursor-not-allowed data-disabled:shadow-none data-disabled:not-data-loading:opacity-48",
    // A busy button keeps its look and only stops responding.
    "data-loading:cursor-progress",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-primary text-on-primary shadow-primary",
          "not-data-disabled:hover:-translate-y-px not-data-disabled:hover:bg-primary-hover",
          "not-data-disabled:active:translate-y-0 not-data-disabled:active:bg-primary-active",
        ],
        secondary: [
          "border-line bg-surface text-fg-body",
          "not-data-disabled:hover:border-primary not-data-disabled:hover:text-primary-text",
          "not-data-disabled:active:bg-primary-pale",
        ],
        outline: [
          "border-primary text-primary-text",
          "not-data-disabled:hover:bg-primary-light not-data-disabled:active:bg-primary-light",
        ],
        tertiary: [
          "text-primary-text",
          "not-data-disabled:hover:text-primary-text-hover not-data-disabled:hover:underline not-data-disabled:active:text-primary-text-pressed",
        ],
        subtle: [
          "text-fg-secondary",
          "not-data-disabled:hover:bg-subtle not-data-disabled:hover:text-fg not-data-disabled:active:bg-pressed",
        ],
        destructive: [
          "bg-destructive text-on-destructive",
          "not-data-disabled:hover:bg-destructive-hover not-data-disabled:active:bg-destructive-active",
        ],
        icon: [
          // The tertiary grey keeps the glyph quiet at rest while it stays above 3:1 on the surface and canvas.
          "text-fg-tertiary",
          "not-data-disabled:hover:bg-primary-light not-data-disabled:hover:text-primary-text not-data-disabled:active:bg-primary-light",
        ],
      },
      size: {
        small: "h-7.5 px-3 text-caption [&_svg]:size-3.75",
        medium: "h-10.5 px-4 text-body-sm [&_svg]:size-4.25",
        large: "h-12 px-5 text-body [&_svg]:size-4.5",
      },
      // Set by the component: no label, so the button is a square of its height.
      iconOnly: { true: "px-0", false: "" },
    },
    compoundVariants: [
      { iconOnly: true, size: "small", className: "w-7.5" },
      { iconOnly: true, size: "medium", className: "w-10.5" },
      { iconOnly: true, size: "large", className: "w-12" },
      // The tertiary link has no box of its own: less padding keeps it inline with text.
      { variant: "tertiary", size: "small", className: "px-2" },
    ],
    defaultVariants: { variant: "secondary", size: "medium", iconOnly: false },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

/**
 * A button-only contract: native button attributes plus the few props this app
 * uses. Links are built with a router Link, not by turning this into an anchor.
 */
export interface ButtonProps
  extends
    Omit<ComponentPropsWithoutRef<"button">, "color">,
    Pick<VariantProps<typeof buttonVariants>, "variant" | "size"> {
  /** An icon sized by the button's size. Decorative: give an icon-only button an `aria-label`. */
  icon?: ReactNode | undefined;
  iconPosition?: "before" | "after" | undefined;
  /** Looks disabled and ignores clicks, but stays in the tab order. */
  disabledFocusable?: boolean | undefined;
  /** Shows a spinner and blocks clicks while keeping the button focusable. */
  isLoading?: boolean | undefined;
}

/**
 * A native button in one of the variants: primary for the one main action of a view, secondary (the
 * default) for the rest, subtle in a toolbar, destructive to delete, icon for a lone glyph. Its type is
 * "button" unless another is given, so it never submits a form by accident.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant,
      size,
      icon,
      iconPosition = "before",
      disabledFocusable = false,
      isLoading = false,
      disabled = false,
      className,
      children,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const isBlocked = disabledFocusable || isLoading;
    const hasChildren = children !== undefined && children !== null && children !== false;

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (isBlocked) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    const iconNode = isLoading ? <Spinner size="tiny" inherit /> : icon;

    return (
      <BaseButton
        {...rest}
        ref={ref}
        type={rest.type ?? "button"}
        // A busy or focusable-disabled button stays in the tab order so focus is not lost.
        disabled={disabled || isBlocked}
        focusableWhenDisabled={!disabled && isBlocked}
        className={cn(buttonVariants({ variant, size, iconOnly: !hasChildren }), className)}
        data-loading={isLoading || undefined}
        aria-busy={isLoading || undefined}
        onClick={handleClick}
      >
        {iconPosition === "before" ? iconNode : null}
        {hasChildren ? children : null}
        {iconPosition === "after" ? iconNode : null}
      </BaseButton>
    );
  },
);

Button.displayName = "Button";
