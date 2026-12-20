import { describe, expect, it } from "vitest";
import {
  applyMask,
  caretAfterSlots,
  countSlotsBefore,
  maskPlaceholder,
  parseMask,
} from "../../src/patterns/MaskedTextField/mask-engine";

describe("parseMask", () => {
  it("parses digit, letter, alnum, literal and escaped tokens", () => {
    expect(parseMask("9a*-\\9")).toEqual([
      { kind: "slot", slot: "digit" },
      { kind: "slot", slot: "letter" },
      { kind: "slot", slot: "alnum" },
      { kind: "literal", char: "-" },
      { kind: "literal", char: "9" },
    ]);
  });
});

describe("applyMask", () => {
  it("formats card numbers and skips invalid characters", () => {
    expect(applyMask("4111222233334444", "9999 9999 9999 9999")).toEqual({
      masked: "4111 2222 3333 4444",
      unmasked: "4111222233334444",
      complete: true,
    });
    expect(applyMask("41ab11 22", "9999 9999")).toEqual({
      masked: "4111 22",
      unmasked: "411122",
      complete: false,
    });
  });

  it("handles leading and inner literals without getting stuck on backspace", () => {
    expect(applyMask("", "(999) 999-9999")).toEqual({ masked: "", unmasked: "", complete: false });
    expect(applyMask("555", "(999) 999-9999")).toEqual({ masked: "(555", unmasked: "555", complete: false });
    expect(applyMask("5551", "(999) 999-9999")).toEqual({ masked: "(555) 1", unmasked: "5551", complete: false });
    expect(applyMask("(555) 123-4567", "(999) 999-9999")).toEqual({
      masked: "(555) 123-4567",
      unmasked: "5551234567",
      complete: true,
    });
  });

  it("supports letters, alphanumeric and escaped literal digits", () => {
    expect(applyMask("ab12 3cd", "aa99 9aa")).toEqual({
      masked: "ab12 3cd",
      unmasked: "ab123cd",
      complete: true,
    });
    expect(applyMask("9-42", "\\9-99")).toEqual({ masked: "9-42", unmasked: "42", complete: true });
    expect(applyMask("42", "\\9-99")).toEqual({ masked: "9-42", unmasked: "42", complete: true });
    expect(applyMask("a1", "**")).toEqual({ masked: "a1", unmasked: "a1", complete: true });
  });
});

describe("maskPlaceholder and caret mapping", () => {
  it("builds locale-neutral placeholders", () => {
    expect(maskPlaceholder("9999-9999")).toBe("____-____");
    expect(maskPlaceholder("(999) 999", "#")).toBe("(###) ###");
  });

  it("maps caret positions accurately across separators", () => {
    const pattern = "9999 9999";
    expect(countSlotsBefore("1234 56", 6, pattern)).toBe(5);
    expect(caretAfterSlots("1234 56", 4, pattern)).toBe(4);
    expect(caretAfterSlots("1234 56", 5, pattern)).toBe(6);
    expect(caretAfterSlots("1234 56", 0, pattern)).toBe(0);
  });
});
