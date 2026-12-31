import { describe, expect, it } from "vitest";
import { formatEditableNumber, parseLocaleNumber } from "../../src/patterns/CurrencyField/locale-number";

describe("parseLocaleNumber", () => {
  it("parses en-US grouped decimals and currency text", () => {
    expect(parseLocaleNumber("1,234.56", "en-US")).toBe(1234.56);
    expect(parseLocaleNumber("$2,500.00", "en-US")).toBe(2500);
    expect(parseLocaleNumber("-42.5", "en-US")).toBe(-42.5);
    expect(parseLocaleNumber("\u221210.25", "en-US")).toBe(-10.25);
  });

  it("parses comma-decimal locales like de-DE and fr-FR without 100x errors", () => {
    expect(parseLocaleNumber("1.234,56", "de-DE")).toBe(1234.56);
    expect(parseLocaleNumber("12,50", "de-DE")).toBe(12.5);
    expect(parseLocaleNumber("1.234", "de-DE")).toBe(1234);
    expect(parseLocaleNumber("1\u202f234,56", "fr-FR")).toBe(1234.56);
  });

  it("returns null for empty, partial or invalid inputs", () => {
    expect(parseLocaleNumber("", "en-US")).toBeNull();
    expect(parseLocaleNumber("   ", "en-US")).toBeNull();
    expect(parseLocaleNumber("-", "en-US")).toBeNull();
    expect(parseLocaleNumber(".", "en-US")).toBeNull();
    expect(parseLocaleNumber(",", "de-DE")).toBeNull();
    expect(parseLocaleNumber("abc", "en-US")).toBeNull();
  });
});

describe("formatEditableNumber", () => {
  it("omits grouping separators while preserving locale decimal separators", () => {
    expect(formatEditableNumber(1234.5, "en-US", 2)).toBe("1234.5");
    expect(formatEditableNumber(1234.5, "de-DE", 2)).toBe("1234,5");
    expect(formatEditableNumber(1000, "en-US", 0)).toBe("1000");
  });
});
