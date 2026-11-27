/**
 * A phone number as the form and the backend hold it: E.164, the calling code and the digits with nothing
 * between them, e.g. "+972541234567". An empty string is "no number". FormPhoneField reads and writes this
 * format, and nothing else does the splitting.
 */

/** Joins a calling code ("+972") and the digits ("541234567") into E.164: "+972541234567". */
export const joinPhone = (dialCode: string, digits: string): string => `${dialCode.trim()}${digits.trim()}`;

/**
 * Splits an E.164 number into its calling code and digits. E.164 has no separator, so the code is the longest
 * of `dialCodes` (with their plus sign, e.g. "+1", "+972") that the number starts with. Spaces, hyphens and
 * brackets are ignored, so "+972-54-123 4567" reads too. A number that starts with none of them has no code
 * and all its digits.
 */
export const splitPhone = (value: string, dialCodes: readonly string[]): { dialCode: string; digits: string } => {
  const compact = value.replace(/[\s\-().]/g, "");
  if (compact === "") return { dialCode: "", digits: "" };
  const dialCode = dialCodes
    .filter((code) => code !== "" && compact.startsWith(code))
    .reduce((longest, code) => (code.length > longest.length ? code : longest), "");
  return { dialCode, digits: compact.slice(dialCode.length).replace(/\D/g, "") };
};

/**
 * Reads text pasted into a phone number's digits. Text that starts with a plus sign and one of `dialCodes`
 * ("+44 7700 900123") is a whole international number: its calling code and its digits. Anything else (digits
 * alone, or a code that is not offered) gives null, and is the number's digits for the code already chosen.
 */
export const readInternationalPhone = (
  text: string,
  dialCodes: readonly string[],
): { dialCode: string; digits: string } | null => {
  const trimmed = text.trim();
  if (!trimmed.startsWith("+")) return null;
  const parts = splitPhone(trimmed, dialCodes);
  return parts.dialCode === "" ? null : parts;
};
