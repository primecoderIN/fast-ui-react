"use client";

import { useRef, type ReactNode, type SubmitEvent } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cn } from "../../utils/cn";
import { findFirstField } from "../../utils/first-field";

/** The edge it slides in from: `start` (left, right to left on the right) suits navigation, `end` filters and details. */
export type DrawerSide = "start" | "end";

/** `medium` pads the content; `none` leaves it edge to edge, e.g. a navigation list that brings its own. */
export type DrawerPadding = "none" | "medium";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The drawer's name: shown in its header, and its accessible name. */
  title: string;
  /** Keep the title for assistive technology only, and draw no header: e.g. navigation that has its own heading. */
  hideTitle?: boolean | undefined;
  side?: DrawerSide | undefined;
  /** A small glyph before the title. */
  icon?: ReactNode | undefined;
  /** At the end of the header, e.g. a Reset button. */
  headerAction?: ReactNode | undefined;
  children: ReactNode;
  /** Pinned under the content, e.g. the Apply button. */
  footer?: ReactNode | undefined;
  /** Makes the content and footer one form, so Enter in a field submits it. */
  onSubmit?: ((event: SubmitEvent<HTMLFormElement>) => void) | undefined;
  padding?: DrawerPadding | undefined;
  /** On the panel, e.g. a width: `w-[min(420px,90vw)]`. */
  className?: string | undefined;
}

const SIDE: Record<DrawerSide, string> = {
  start: [
    "inset-s-0 border-e",
    "data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
    "rtl:data-starting-style:translate-x-full rtl:data-ending-style:translate-x-full",
  ].join(" "),
  end: [
    "inset-e-0 border-s",
    "data-starting-style:translate-x-full data-ending-style:translate-x-full",
    "rtl:data-starting-style:-translate-x-full rtl:data-ending-style:-translate-x-full",
  ].join(" "),
};

const PADDING: Record<DrawerPadding, string> = {
  none: "",
  medium: "gap-6.25 px-4.5 py-8",
};

/**
 * A full-height panel that slides in at one edge over a dimmed page: navigation on a narrow screen (`start`), or
 * filters and details (`end`). A header (glyph, title, an action), scrolling content and a footer; with
 * `hideTitle`, only the content. Opening it puts the cursor in its first field, if it has one; Escape or a click
 * on the page closes it, and focus stays inside while it is open.
 */
export const Drawer = ({
  open,
  onOpenChange,
  title,
  hideTitle = false,
  side = "end",
  icon,
  headerAction,
  children,
  footer,
  onSubmit,
  padding = "medium",
  className,
}: DrawerProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const body = (
    <>
      <div ref={contentRef} className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto", PADDING[padding])}>
        {children}
      </div>
      {footer ? (
        <div className="min-h-16.75 shrink-0 border-t border-line-subtle px-5.5 py-3.25">{footer}</div>
      ) : null}
    </>
  );

  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-1100 bg-scrim backdrop-blur-[2px] transition-opacity duration-200 ease-standard data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <BaseDialog.Popup
          initialFocus={() => findFirstField(contentRef.current) ?? true}
          className={cn(
            "fixed inset-y-0 z-1100 box-border flex w-[min(320px,85vw)] flex-col overflow-hidden",
            "border-line bg-surface text-fg shadow-lg outline-none",
            "transition-[opacity,translate] duration-200 ease-standard data-starting-style:opacity-0 data-ending-style:opacity-0",
            SIDE[side],
            className,
          )}
        >
          {hideTitle ? (
            <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
          ) : (
            <div className="flex min-h-14.5 shrink-0 items-center justify-between gap-3 border-b border-line-subtle px-4.5">
              <div className="flex items-center gap-2.5">
                {icon ? <span className="inline-flex text-primary-active [&_svg]:size-3.75">{icon}</span> : null}
                <BaseDialog.Title className="m-0 text-body-lg font-semibold text-fg">
                  {title}
                </BaseDialog.Title>
              </div>
              {headerAction}
            </div>
          )}
          {onSubmit ? (
            <form noValidate className="flex min-h-0 flex-1 flex-col" onSubmit={onSubmit}>
              {body}
            </form>
          ) : (
            body
          )}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
