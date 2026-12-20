"use client";

import { useControllableState } from "./useControllableState";

/** Options for `useDisclosure()`. */
export interface UseDisclosureOptions {
  /** Controlled open state. Omit to run uncontrolled. */
  open?: boolean | undefined;
  /** Initial open state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean | undefined;
  /** Called whenever the open state changes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Called when transitioning from closed to open. */
  onOpen?: (() => void) | undefined;
  /** Called when transitioning from open to closed. */
  onClose?: (() => void) | undefined;
}

/** State and handlers returned by `useDisclosure()`, aligned with `Dialog`, `Drawer`, `Popover` and `CommandPalette`. */
export interface UseDisclosureReturn {
  /** Whether the disclosure is currently open. */
  open: boolean;
  /** Opens the disclosure (`open = true`). */
  onOpen: () => void;
  /** Closes the disclosure (`open = false`). */
  onClose: () => void;
  /** Toggles between open and closed. */
  onToggle: () => void;
  /** Sets the open state directly; pass straight to a component's `onOpenChange` prop. */
  onOpenChange: (nextOpen: boolean) => void;
}

/**
 * Manages open/close state for overlays such as `Dialog`, `Drawer`, `Popover`, `CommandPalette` or `Popconfirm`.
 * Supports both uncontrolled (`defaultOpen`) and controlled (`open` + `onOpenChange`) usage.
 */
export const useDisclosure = (options: UseDisclosureOptions = {}): UseDisclosureReturn => {
  const { open: controlledOpen, defaultOpen = false, onOpenChange, onOpen: onOpenProp, onClose: onCloseProp } = options;

  const [open, setOpen] = useControllableState<boolean>({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onValueChange: (next) => {
      onOpenChange?.(next);
      if (next) onOpenProp?.();
      else onCloseProp?.();
    },
  });

  const onOpen = (): void => {
    setOpen(true);
  };

  const onClose = (): void => {
    setOpen(false);
  };

  const onToggle = (): void => {
    setOpen((previous) => !previous);
  };

  const handleOpenChange = (nextOpen: boolean): void => {
    setOpen(nextOpen);
  };

  return { open, onOpen, onClose, onToggle, onOpenChange: handleOpenChange };
};
