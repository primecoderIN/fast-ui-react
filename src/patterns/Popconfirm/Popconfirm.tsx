"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Info, TriangleAlert } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";

export type PopconfirmTone = "danger" | "warning" | "info";

const TONE_ICON: Record<PopconfirmTone, { icon: ReactNode; color: string }> = {
  danger: { icon: <TriangleAlert aria-hidden="true" />, color: "text-error-solid" },
  warning: { icon: <TriangleAlert aria-hidden="true" />, color: "text-warning-solid" },
  info: { icon: <Info aria-hidden="true" />, color: "text-info-solid" },
};

export interface PopconfirmProps {
  /** The button that opens the confirmation bubble. It is the trigger itself, so it keeps its own look and props. */
  trigger: ReactElement;
  /** The question asked of the person, e.g. "Delete this invoice?". */
  title: string;
  /** Optional supporting sentence under the title explaining what will happen. */
  description?: string | undefined;
  /** Label of the button that confirms the action, e.g. "Delete". */
  confirmLabel: string;
  /** Label of the button that closes the bubble without acting, e.g. "Cancel". */
  cancelLabel: string;
  /**
   * Called when the person confirms. Returning a Promise keeps the bubble open with a busy confirm button until it
   * settles; resolving closes it, rejecting keeps it open so the person can retry or cancel.
   */
  onConfirm: () => void | Promise<void>;
  /** Called when the person cancels via the cancel button. */
  onCancel?: (() => void) | undefined;
  /**
   * Severity of the action: `"danger"` styles the confirm button as destructive, `"warning"` (default) and `"info"`
   * use the primary button with a matching icon tone.
   */
  tone?: PopconfirmTone | undefined;
  /** Custom icon beside the title. Pass `null` to omit the icon. */
  icon?: ReactNode | undefined;
  /** Controls whether the bubble is open. Omit for uncontrolled state. */
  open?: boolean | undefined;
  /** Called whenever the bubble opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Which side of the trigger the bubble prefers. `inline-start` and `inline-end` follow reading direction. */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end" | undefined;
  /** Which edge of the trigger the bubble aligns to. Defaults to `"center"`. */
  align?: "start" | "center" | "end" | undefined;
  /** Prevents opening the confirmation bubble. */
  disabled?: boolean | undefined;
  /** Extra classes for the popup panel, e.g. a custom width. */
  className?: string | undefined;
}

/**
 * A compact confirmation bubble anchored beside a trigger button: a question, an optional sentence, Cancel and
 * Confirm. Focus lands on Cancel first so an accidental Enter never fires a destructive action, and returns to the
 * trigger on close. For complex confirmations with forms or long text, use Dialog.
 */
export const Popconfirm = ({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  tone = "warning",
  icon,
  open,
  onOpenChange,
  side = "top",
  align = "center",
  disabled = false,
  className,
}: PopconfirmProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isControlled = open !== undefined;
  const isOpen = disabled ? false : isControlled ? open : uncontrolledOpen;

  const updateOpen = (next: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  const handleConfirm = () => {
    if (pending) return;
    const result = onConfirm();
    if (result !== undefined && typeof result.then === "function") {
      setPending(true);
      const settle = async () => {
        try {
          await result;
          if (mountedRef.current) updateOpen(false);
        } catch {
          // Keep the bubble open on rejection so the user can retry or cancel.
        } finally {
          if (mountedRef.current) setPending(false);
        }
      };
      void settle();
      return;
    }
    updateOpen(false);
  };

  const handleCancel = () => {
    if (pending) return;
    onCancel?.();
    updateOpen(false);
  };

  const toneSpec = TONE_ICON[tone];
  const resolvedIcon = icon === undefined ? toneSpec.icon : icon;

  return (
    <BasePopover.Root
      open={isOpen}
      onOpenChange={(next, details) => {
        if (disabled && next) {
          details.cancel();
          return;
        }
        if (!next && pending) {
          details.cancel();
          return;
        }
        updateOpen(next);
      }}
    >
      <BasePopover.Trigger render={trigger} {...(disabled ? { disabled: true } : {})} />
      <BasePopover.Portal>
        <BasePopover.Positioner className={popup.positioner} side={side} align={align} sideOffset={8}>
          <BasePopover.Popup
            initialFocus={cancelRef}
            data-tone={tone}
            className={cn(popup.popup, "w-72 max-w-[calc(100vw-2rem)] p-4 text-start", className)}
          >
            <div className="flex items-start gap-2.5">
              {resolvedIcon !== null ? (
                <span aria-hidden="true" className={cn("mt-0.5 inline-flex shrink-0 [&_svg]:size-4.5", toneSpec.color)}>
                  {resolvedIcon}
                </span>
              ) : null}
              <div className="min-w-0 flex-1">
                <BasePopover.Title className="m-0 text-body-sm font-semibold text-fg">{title}</BasePopover.Title>
                {description ? (
                  <BasePopover.Description className="m-0 mt-1 text-caption font-normal text-fg-secondary">
                    {description}
                  </BasePopover.Description>
                ) : null}
              </div>
            </div>
            <div className="mt-3.5 flex items-center justify-end gap-2">
              <Button ref={cancelRef} variant="secondary" size="small" disabled={pending} onClick={handleCancel}>
                {cancelLabel}
              </Button>
              <Button
                variant={tone === "danger" ? "destructive" : "primary"}
                size="small"
                isLoading={pending}
                onClick={handleConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
};
