import { describe, expect, it } from "vitest";
import { formatFileSize, matchesAccept } from "../../src/patterns/FileUpload/file-size";

describe("formatFileSize", () => {
  it("writes a size in the largest unit that keeps it at 1 or more", () => {
    expect(formatFileSize(0, "en")).toBe("0B");
    expect(formatFileSize(512, "en")).toBe("512B");
    expect(formatFileSize(1024, "en")).toBe("1kB");
    expect(formatFileSize(1536, "en")).toBe("1.5kB");
    expect(formatFileSize(5 * 1024 * 1024, "en")).toBe("5MB");
    expect(formatFileSize(3.25 * 1024 ** 3, "en")).toBe("3.3GB");
  });

  it("does not go past terabytes, and treats a negative size as nothing", () => {
    expect(formatFileSize(2 * 1024 ** 5, "en")).toBe("2,048TB");
    expect(formatFileSize(-5, "en")).toBe("0B");
  });

  it("writes the number the way the locale does", () => {
    expect(formatFileSize(1536, "de")).toContain("1,5");
  });
});

describe("matchesAccept", () => {
  const png = { name: "Photo.PNG", type: "image/png" };
  const pdf = { name: "report.pdf", type: "application/pdf" };

  it("accepts everything when the list is empty or missing", () => {
    expect(matchesAccept(png, undefined)).toBe(true);
    expect(matchesAccept(png, "")).toBe(true);
    expect(matchesAccept(png, " , ")).toBe(true);
  });

  it("matches extensions without regard to case", () => {
    expect(matchesAccept(png, ".png")).toBe(true);
    expect(matchesAccept(png, ".jpg,.PNG")).toBe(true);
    expect(matchesAccept(pdf, ".png")).toBe(false);
  });

  it("matches exact types and wildcards", () => {
    expect(matchesAccept(png, "image/png")).toBe(true);
    expect(matchesAccept(png, "image/*")).toBe(true);
    expect(matchesAccept(pdf, "image/*")).toBe(false);
    expect(matchesAccept(pdf, "image/*, application/pdf")).toBe(true);
  });

  it("does not take a type for an extension of another", () => {
    expect(matchesAccept({ name: "notes.txt", type: "text/plain" }, "image/png")).toBe(false);
  });
});
