"use client";

import { useEffect, useRef } from "react";
import { isEditableTarget, matchesHotkey, parseHotkey } from "./hotkeys-parse";

/** Options controlling when and how a keyboard shortcut fires. */
export interface UseHotkeysOptions {
  /** Calls `event.preventDefault()` before invoking the handler. Defaults to `true`. */
  preventDefault?: boolean | undefined;
  /** Allows the shortcut to trigger while focus is inside `<input>`, `<textarea>`, `<select>` or `contenteditable`. Defaults to `false`. */
  enableOnEditable?: boolean | undefined;
  /** Enables or disables the shortcut. Defaults to `true`. */
  enabled?: boolean | undefined;
}

/** A single shortcut entry: `[combo, handler]` or `[combo, handler, options]`. */
export type HotkeyItem = readonly [
  combo: string,
  handler: (event: KeyboardEvent) => void,
  options?: UseHotkeysOptions | undefined,
];

const isApplePlatform = (): boolean => {
  if (typeof navigator === "undefined") return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string | undefined } | undefined }).userAgentData
      ?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
};

/**
 * Registers global keyboard shortcuts on `window` (for example `[["mod+k", openPalette], ["Escape", close]]`).
 * Supports `"mod"` (Command on macOS, Control elsewhere) and ignores editable inputs unless `enableOnEditable` is `true`.
 */
export const useHotkeys = (hotkeys: readonly HotkeyItem[], options: UseHotkeysOptions = {}): void => {
  const hotkeysRef = useRef(hotkeys);
  const optionsRef = useRef(options);

  useEffect(() => {
    hotkeysRef.current = hotkeys;
    optionsRef.current = options;
  }, [hotkeys, options]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onKeyDown = (event: KeyboardEvent): void => {
      const defaults = optionsRef.current;
      if (defaults.enabled === false) return;
      const isMac = isApplePlatform();
      const targetIsEditable = isEditableTarget(event.target);

      for (const [combo, handler, itemOptions] of hotkeysRef.current) {
        const enabled = itemOptions?.enabled ?? defaults.enabled ?? true;
        if (!enabled) continue;
        const enableOnEditable = itemOptions?.enableOnEditable ?? defaults.enableOnEditable ?? false;
        if (targetIsEditable && !enableOnEditable) continue;

        const parsed = parseHotkey(combo);
        if (!matchesHotkey(parsed, event, isMac)) continue;

        const shouldPreventDefault = itemOptions?.preventDefault ?? defaults.preventDefault ?? true;
        if (shouldPreventDefault) event.preventDefault();
        handler(event);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);
};
