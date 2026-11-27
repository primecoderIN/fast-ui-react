// Reading a pasted phone number: an international one carries its own calling code.
import { describe, expect, it } from "vitest";
import { readInternationalPhone } from "../../src/patterns/PhoneField/phone-value";

const CODES = ["+1", "+1242", "+44", "+972"];

describe("readInternationalPhone", () => {
  it("splits a number written with its calling code, however it is spaced", () => {
    expect(readInternationalPhone("+44 7700 900123", CODES)).toEqual({ dialCode: "+44", digits: "7700900123" });
    expect(readInternationalPhone("  +972-54-123 4567\n", CODES)).toEqual({ dialCode: "+972", digits: "541234567" });
  });

  it("takes the longest code the number starts with", () => {
    expect(readInternationalPhone("+1 242 555 1234", CODES)).toEqual({ dialCode: "+1242", digits: "5551234" });
    expect(readInternationalPhone("+1 202 555 0123", CODES)).toEqual({ dialCode: "+1", digits: "2025550123" });
  });

  it("leaves digits without a plus sign to the code already chosen", () => {
    expect(readInternationalPhone("7700 900123", CODES)).toBeNull();
    expect(readInternationalPhone("447700900123", CODES)).toBeNull();
  });

  it("leaves a number whose code is not offered to the code already chosen", () => {
    expect(readInternationalPhone("+33 6 12 34 56 78", CODES)).toBeNull();
    expect(readInternationalPhone("+", CODES)).toBeNull();
  });

  it("reads a code with no digits yet", () => {
    expect(readInternationalPhone("+44", CODES)).toEqual({ dialCode: "+44", digits: "" });
  });
});
