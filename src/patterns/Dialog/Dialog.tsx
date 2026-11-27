"use client";

import { useRef, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cva } from "class-variance-authority";
import { Button } from "../../components/Button/Button";
import { IconTile } from "../../components/IconTile/IconTile";
import { findFirstField } from "../../utils/first-field";

/**
 * Figma's modal: a 16px-rounded white card with a grey hairline and a deep
 * shadow, rising in over a dimmed, blurred page. A header (icon tile, eyebrow,
 * 23px title, close), a body that scrolls, and an off-white footer with its
 * buttons at the end. At most 940px tall and 40px short of the viewport. A
 * dialog with fields opens with the cursor in the first one.
 */
const dialogPopup = cva(
  [
    "box-border flex max-h-[min(940px,calc(100dvh-40px))] w-full flex-col overflow-hidden rounded-xl border border-line-strong bg-surface text-fg shadow-modal outline-none",
    "transition-[opacity,translate,scale] duration-200 ease-standard",
    "data-starting-style:translate-y-2.5 data-starting-style:scale-98 data-starting-style:opacity-0",
    "data-ending-style:translate-y-2.5 data-ending-style:scale-98 data-ending-style:opacity-0",
  ],
  {
    variants: {
      size: {
        narrow: "max-w-120",
        default: "max-w-200",
        wide: "max-w-235",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** The small teal line above the title, e.g. the section the dialog belongs to. */
  eyebrow?: string | undefined;
  /** An icon in a teal tile before the title. */
  icon?: ReactNode | undefined;
  /** One small grey line under the title, e.g. an id. */
  description?: string | undefined;
  children: ReactNode;
  /** Footer buttons, end-aligned in the order given: Cancel first, then the primary action. */
  actions?: ReactNode | undefined;
  /** Accessible name for the close (X) button. The button is omitted when not provided. */
  closeLabel?: string | undefined;
  /** "alert" blocks outside-click and Escape dismissal, for decisions that must be answered. */
  modalType?: "modal" | "alert" | undefined;
  /** Widest the dialog grows: 480px, 800px (default) or 940px. */
  size?: "narrow" | "default" | "wide" | undefined;
}

/**
 * A modal dialog, opened and closed by its caller through `open` and `onOpenChange`: a header with an
 * icon tile, eyebrow, title and close button, a body that scrolls, and a footer of actions.
 */
export const Dialog = ({
  open,
  onOpenChange,
  title,
  eyebrow,
  icon,
  description,
  children,
  actions,
  closeLabel,
  modalType = "modal",
  size = "default",
}: DialogProps) => {
  const bodyRef = useRef<HTMLDivElement>(null);

  return (
    <BaseDialog.Root
      open={open}
      disablePointerDismissal={modalType === "alert"}
      onOpenChange={(next, details) => {
        if (modalType === "alert" && details.reason === "escape-key") {
          details.cancel();
          return;
        }
        onOpenChange(next);
      }}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-1100 bg-overlay backdrop-blur-[5px] transition-opacity duration-200 ease-standard data-starting-style:opacity-0 data-ending-style:opacity-0" />
        {/* Covers the screen and centres the dialog; the dialog's own body scrolls. */}
        <BaseDialog.Viewport className="fixed inset-0 z-1100 box-border grid place-items-center px-4.5 py-8">
          <BaseDialog.Popup
            initialFocus={() => findFirstField(bodyRef.current) ?? true}
            className={dialogPopup({ size })}
            {...(modalType === "alert" ? { role: "alertdialog" } : {})}
          >
            <div className="flex min-h-21.5 shrink-0 items-center gap-3.5 border-b border-line px-6.5 py-5">
              {icon ? <IconTile icon={icon} size="large" /> : null}
              <div className="flex min-w-0 flex-1 flex-col">
                {eyebrow ? (
                  <span className="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    {eyebrow}
                  </span>
                ) : null}
                <BaseDialog.Title className="m-0 mt-0.75 min-w-0 text-dialog-title text-fg">
                  {title}
                </BaseDialog.Title>
                {description ? (
                  <BaseDialog.Description className="m-0 mt-0.5 text-caption font-normal text-fg-secondary">
                    {description}
                  </BaseDialog.Description>
                ) : null}
              </div>
              {closeLabel ? (
                <BaseDialog.Close
                  render={
                    <Button
                      variant="icon"
                      aria-label={closeLabel}
                      icon={<X />}
                      className="size-9 not-data-disabled:hover:bg-subtle not-data-disabled:hover:text-fg"
                    />
                  }
                />
              ) : null}
            </div>
            <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-7 pt-6.5 pb-7.5 text-body">
              {children}
            </div>
            {actions ? (
              <div className="flex min-h-19.5 shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-line bg-faint px-6.5 py-4.25">
                {actions}
              </div>
            ) : null}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
