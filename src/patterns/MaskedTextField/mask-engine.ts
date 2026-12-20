/*
 * Pure input mask engine for MaskedTextField. No React or DOM imports so it stays server-safe and easy to test.
 *
 * Pattern syntax:
 *   9   ASCII digit (0-9)
 *   a   ASCII letter (a-z, A-Z)
 *   *   ASCII letter or digit
 *   \x  escaped literal character x
 *   any other character is a fixed literal separator (e.g. "-", " ", "/", "(", ")")
 */

export type MaskSlotKind = "digit" | "letter" | "alnum";

export type MaskToken = { kind: "slot"; slot: MaskSlotKind } | { kind: "literal"; char: string };

export interface MaskedResult {
  /** Formatted string with literals inserted up to the last matched slot. */
  masked: string;
  /** Raw slot characters only, with literals stripped. */
  unmasked: string;
  /** True when every slot defined in the pattern has been filled. */
  complete: boolean;
}

const matchesSlot = (char: string, slot: MaskSlotKind): boolean => {
  if (slot === "digit") return char >= "0" && char <= "9";
  if (slot === "letter") return (char >= "a" && char <= "z") || (char >= "A" && char <= "Z");
  return (char >= "0" && char <= "9") || (char >= "a" && char <= "z") || (char >= "A" && char <= "Z");
};

/** Parses a mask pattern string into an ordered list of slots and fixed literal characters. */
export const parseMask = (pattern: string): readonly MaskToken[] => {
  const tokens: MaskToken[] = [];
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i] ?? "";
    if (ch === "\\" && i + 1 < pattern.length) {
      i += 1;
      tokens.push({ kind: "literal", char: pattern[i] ?? "" });
    } else if (ch === "9") {
      tokens.push({ kind: "slot", slot: "digit" });
    } else if (ch === "a") {
      tokens.push({ kind: "slot", slot: "letter" });
    } else if (ch === "*") {
      tokens.push({ kind: "slot", slot: "alnum" });
    } else {
      tokens.push({ kind: "literal", char: ch });
    }
  }
  return tokens;
};

/**
 * Formats `input` against `pattern`, accepting either raw slot characters or already-formatted text (such as a paste).
 * Literals are flushed only right before a matched slot so deleting backwards never gets stuck on a trailing separator.
 */
export const applyMask = (input: string, pattern: string): MaskedResult => {
  const tokens = parseMask(pattern);
  const totalSlots = tokens.filter((token) => token.kind === "slot").length;
  if (totalSlots === 0) {
    return { masked: "", unmasked: "", complete: true };
  }

  let masked = "";
  let unmasked = "";
  let pendingLiterals = "";
  let inputIndex = 0;
  let filledSlots = 0;

  for (const token of tokens) {
    if (inputIndex >= input.length) break;

    if (token.kind === "literal") {
      pendingLiterals += token.char;
      if (input[inputIndex] === token.char) {
        inputIndex += 1;
      }
      continue;
    }

    // Advance through the input until a character satisfies this slot.
    let matched: string | null = null;
    while (inputIndex < input.length) {
      const candidate = input[inputIndex] ?? "";
      inputIndex += 1;
      if (matchesSlot(candidate, token.slot)) {
        matched = candidate;
        break;
      }
    }

    if (matched === null) break;

    masked += pendingLiterals + matched;
    unmasked += matched;
    pendingLiterals = "";
    filledSlots += 1;
  }

  return {
    masked,
    unmasked,
    complete: filledSlots === totalSlots,
  };
};

/** Builds a locale-neutral placeholder string from `pattern`, e.g. `"9999 9999"` -> `"____ ____"`. */
export const maskPlaceholder = (pattern: string, slotChar = "_"): string =>
  parseMask(pattern)
    .map((token) => (token.kind === "slot" ? slotChar : token.char))
    .join("");

/** Counts how many valid slot characters appear in `text` before `caret`. */
export const countSlotsBefore = (text: string, caret: number, pattern: string): number =>
  applyMask(text.slice(0, Math.max(0, caret)), pattern).unmasked.length;

/** Finds the caret index in `masked` immediately after `slotCount` slot characters. */
export const caretAfterSlots = (masked: string, slotCount: number, pattern: string): number => {
  if (slotCount <= 0) return 0;
  const tokens = parseMask(pattern);
  let seenSlots = 0;
  let pos = 0;

  for (const token of tokens) {
    if (pos >= masked.length) break;
    pos += 1;
    if (token.kind === "slot") {
      seenSlots += 1;
      if (seenSlots >= slotCount) return pos;
    }
  }
  return masked.length;
};
