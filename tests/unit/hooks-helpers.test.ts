import { describe, expect, it } from "vitest";
import { BREAKPOINT_MIN_WIDTH, breakpointStateFromWidth, resolveBreakpoint } from "../../src/hooks/breakpoints";
import {
  isEditableTarget,
  matchesHotkey,
  parseHotkey,
  type HotkeyKeyboardEventLike,
} from "../../src/hooks/hotkeys-parse";
import { deserializeStorageValue, serializeStorageValue } from "../../src/hooks/storage-value";

const keyEvent = (overrides: Partial<HotkeyKeyboardEventLike> = {}): HotkeyKeyboardEventLike => ({
  key: "",
  code: "",
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...overrides,
});

describe("hotkeys-parse", () => {
  it("parses modifiers, aliases, and literal plus keys", () => {
    expect(parseHotkey("mod+K")).toEqual({
      key: "k",
      ctrl: false,
      meta: false,
      alt: false,
      shift: false,
      mod: true,
    });

    expect(parseHotkey("ctrl+shift+Esc")).toEqual({
      key: "escape",
      ctrl: true,
      meta: false,
      alt: false,
      shift: true,
      mod: false,
    });

    expect(parseHotkey("alt+Space")).toEqual({
      key: " ",
      ctrl: false,
      meta: false,
      alt: true,
      shift: false,
      mod: false,
    });

    expect(parseHotkey("mod++")).toEqual({
      key: "+",
      ctrl: false,
      meta: false,
      alt: false,
      shift: false,
      mod: true,
    });

    expect(parseHotkey("+")).toEqual({
      key: "+",
      ctrl: false,
      meta: false,
      alt: false,
      shift: false,
      mod: false,
    });
  });

  it("matches mod against Meta on macOS and Control on Windows/Linux", () => {
    const parsed = parseHotkey("mod+k");
    const macEvent = keyEvent({ key: "k", code: "KeyK", metaKey: true });
    const winEvent = keyEvent({ key: "k", code: "KeyK", ctrlKey: true });

    expect(matchesHotkey(parsed, macEvent, true)).toBe(true);
    expect(matchesHotkey(parsed, winEvent, true)).toBe(false);
    expect(matchesHotkey(parsed, winEvent, false)).toBe(true);
    expect(matchesHotkey(parsed, macEvent, false)).toBe(false);
  });

  it("matches shifted punctuation such as '?' without requiring explicit shift+", () => {
    const parsed = parseHotkey("?");
    expect(matchesHotkey(parsed, keyEvent({ key: "?", code: "Slash", shiftKey: true }), false)).toBe(true);
    expect(matchesHotkey(parsed, keyEvent({ key: "/", code: "Slash", shiftKey: false }), false)).toBe(false);
  });

  it("falls back to physical event.code when Alt modifies the printed character", () => {
    const parsed = parseHotkey("alt+k");
    expect(matchesHotkey(parsed, keyEvent({ key: "˚", code: "KeyK", altKey: true }), true)).toBe(true);
  });

  it("detects editable elements safely", () => {
    expect(isEditableTarget(null)).toBe(false);
    expect(isEditableTarget({ tagName: "DIV" } as unknown as EventTarget)).toBe(false);
    expect(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "textarea" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "SELECT" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget)).toBe(true);
    expect(
      isEditableTarget({
        tagName: "SPAN",
        isContentEditable: false,
        closest: () => ({}),
      } as unknown as EventTarget),
    ).toBe(true);
  });
});

describe("storage-value", () => {
  it("round-trips JSON values and falls back on null or invalid JSON", () => {
    const payload = { theme: "dark", count: 3, tags: ["a", "b"] };
    const serialized = serializeStorageValue(payload);
    expect(deserializeStorageValue(serialized, { theme: "light", count: 0, tags: [] })).toEqual(payload);
    expect(deserializeStorageValue(null, "fallback")).toBe("fallback");
    expect(deserializeStorageValue("{broken json", 42)).toBe(42);
  });
});

describe("breakpoints", () => {
  it("resolves Tailwind CSS 4 default breakpoints accurately", () => {
    expect(BREAKPOINT_MIN_WIDTH.sm).toBe(640);
    expect(BREAKPOINT_MIN_WIDTH["2xl"]).toBe(1536);

    expect(resolveBreakpoint(375)).toBe("base");
    expect(resolveBreakpoint(640)).toBe("sm");
    expect(resolveBreakpoint(768)).toBe("md");
    expect(resolveBreakpoint(1024)).toBe("lg");
    expect(resolveBreakpoint(1280)).toBe("xl");
    expect(resolveBreakpoint(1536)).toBe("2xl");

    expect(breakpointStateFromWidth(1024)).toEqual({
      current: "lg",
      sm: true,
      md: true,
      lg: true,
      xl: false,
      "2xl": false,
    });
  });
});
