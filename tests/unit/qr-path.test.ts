import { encode } from "uqr";
import { describe, expect, it } from "vitest";
import { qrPath } from "../../src/patterns/QRCode/qr-path";

describe("qrPath", () => {
  it("writes a run of dark modules as one rectangle", () => {
    expect(qrPath([[true, true, false, true]])).toBe("M0 0h2v1h-2zM3 0h1v1h-1z");
  });

  it("starts each row's rectangles at its own height", () => {
    expect(
      qrPath([
        [true, false],
        [false, true],
      ]),
    ).toBe("M0 0h1v1h-1zM1 1h1v1h-1z");
  });

  it("is empty for a matrix with nothing dark, or none at all", () => {
    expect(qrPath([[false, false]])).toBe("");
    expect(qrPath([])).toBe("");
  });

  it("moves every module in by the margin", () => {
    expect(qrPath([[true]], 4)).toBe("M4 4h1v1h-1z");
  });

  it("draws the dark modules of a real code and no others", () => {
    const { data } = encode("https://example.com", { ecc: "M", border: 0 });
    const dark = data.flat().filter(Boolean).length;
    // Add up the widths of the rectangles: the number of dark modules is the same.
    const widths = [...qrPath(data).matchAll(/h(\d+)v1/g)].map((match) => Number(match[1]));
    expect(widths.reduce((sum, width) => sum + width, 0)).toBe(dark);
    expect(dark).toBeGreaterThan(100);
  });
});
