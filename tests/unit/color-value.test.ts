import { describe, expect, it } from "vitest";
import { hexToHsv, hsvToHex, parseHex } from "../../src/patterns/ColorPicker/color-value";

describe("parseHex", () => {
  it("writes a colour as #rrggbb in lower case", () => {
    expect(parseHex("#6D28D9")).toBe("#6d28d9");
    expect(parseHex("6d28d9")).toBe("#6d28d9");
    expect(parseHex("  #6d28d9 ")).toBe("#6d28d9");
  });

  it("doubles each digit of the short form", () => {
    expect(parseHex("#6d2")).toBe("#66dd22");
    expect(parseHex("FFF")).toBe("#ffffff");
  });

  it.each(["", "#", "#12", "#1234", "#12345", "#1234567", "#ggg", "red", "rgb(0,0,0)"])("rejects %j", (text) => {
    expect(parseHex(text)).toBeNull();
  });
});

describe("hexToHsv and hsvToHex", () => {
  it("reads the primaries and the greys", () => {
    expect(hexToHsv("#ff0000")).toEqual({ h: 0, s: 100, v: 100 });
    expect(hexToHsv("#00ff00")).toEqual({ h: 120, s: 100, v: 100 });
    expect(hexToHsv("#0000ff")).toEqual({ h: 240, s: 100, v: 100 });
    expect(hexToHsv("#ffffff")).toEqual({ h: 0, s: 0, v: 100 });
    expect(hexToHsv("#000000")).toEqual({ h: 0, s: 0, v: 0 });
    expect(hexToHsv("#808080")?.s).toBe(0);
  });

  it("returns null for a text that is not a colour", () => {
    expect(hexToHsv("blue")).toBeNull();
  });

  it("writes a hue, saturation and brightness as hex", () => {
    expect(hsvToHex({ h: 0, s: 100, v: 100 })).toBe("#ff0000");
    expect(hsvToHex({ h: 60, s: 100, v: 100 })).toBe("#ffff00");
    expect(hsvToHex({ h: 180, s: 100, v: 100 })).toBe("#00ffff");
    expect(hsvToHex({ h: 300, s: 100, v: 100 })).toBe("#ff00ff");
    expect(hsvToHex({ h: 200, s: 0, v: 50 })).toBe("#808080");
  });

  it("keeps each value within its range, and a hue around the circle", () => {
    expect(hsvToHex({ h: 0, s: 150, v: 150 })).toBe("#ff0000");
    expect(hsvToHex({ h: 360, s: 100, v: 100 })).toBe("#ff0000");
    expect(hsvToHex({ h: -120, s: 100, v: 100 })).toBe("#0000ff");
    expect(hsvToHex({ h: 0, s: -5, v: -5 })).toBe("#000000");
  });

  it("converts every colour of a spread of the 24-bit range back to itself", () => {
    for (let r = 0; r < 256; r += 15) {
      for (let g = 0; g < 256; g += 15) {
        for (let b = 0; b < 256; b += 15) {
          const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
          const hsv = hexToHsv(hex);
          expect(hsv && hsvToHex(hsv), hex).toBe(hex);
        }
      }
    }
  });
});
