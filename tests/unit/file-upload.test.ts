import { describe, expect, it } from "vitest";
import { addFiles } from "../../src/patterns/FileUpload/add-files";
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

describe("addFiles", () => {
  const notes = new File(["hello world"], "notes.txt", { type: "text/plain", lastModified: 1 });
  const photo = new File([new Uint8Array(2048)], "photo.png", { type: "image/png", lastModified: 2 });
  const dot = new File(["x"], "dot.png", { type: "image/png", lastModified: 3 });
  const dash = new File(["y"], "dash.png", { type: "image/png", lastModified: 4 });

  it("adds to the list with `multiple`, keeping a file chosen twice once and not reporting it", () => {
    const again = new File(["hello world"], "notes.txt", { type: "text/plain", lastModified: 1 });
    expect(addFiles([notes], [photo, again], { multiple: true })).toEqual({ files: [notes, photo], rejected: [] });
  });

  it("refuses what breaks `accept`, `maxSize` or `maxFiles`, with the reason", () => {
    const result = addFiles([], [notes, photo, dot, dash], {
      accept: "image/*",
      maxSize: 1024,
      maxFiles: 1,
      multiple: true,
    });
    expect(result.files).toEqual([dot]);
    expect(result.rejected).toEqual([
      { file: notes, reason: "type" },
      { file: photo, reason: "size" },
      { file: dash, reason: "count" },
    ]);
  });

  it("without `multiple`, replaces the file and takes the first of several, refusing the others as `count`", () => {
    expect(addFiles([notes], [photo], { multiple: false })).toEqual({ files: [photo], rejected: [] });
    expect(addFiles([notes], [dot, dash, photo], { multiple: false })).toEqual({
      files: [dot],
      rejected: [
        { file: dash, reason: "count" },
        { file: photo, reason: "count" },
      ],
    });
  });

  it("without `multiple`, still gives the reason a file was refused before a later one is taken", () => {
    expect(addFiles([], [notes, dot], { accept: "image/*", multiple: false })).toEqual({
      files: [dot],
      rejected: [{ file: notes, reason: "type" }],
    });
  });
});
