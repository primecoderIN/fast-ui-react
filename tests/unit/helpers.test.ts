// The small pure helpers the components and apps rely on.
import { describe, expect, it } from "vitest";
import { toErrorText } from "../../src/patterns/FormField/error-message";
import { getPageItems } from "../../src/patterns/Pagination/page-items";
import { joinPhone, splitPhone } from "../../src/patterns/PhoneField/phone-value";
import { cn } from "../../src/utils/cn";

describe("cn", () => {
  it("lets the later Tailwind class win", () => {
    expect(cn("p-4", "p-6")).toBe("p-6");
    expect(cn("rounded-tile", "rounded-pill")).toBe("rounded-pill");
  });

  it("keeps the design system's font size and text colour apart (they are different groups)", () => {
    expect(cn("text-body-sm", "text-fg-secondary")).toBe("text-body-sm text-fg-secondary");
  });

  it("drops falsy values", () => {
    expect(cn("a", false, undefined, null, "c")).toBe("a c");
  });
});

/** Page items as `[1, 2, "…", 7]`, which reads like the buttons. */
const pages = (current: number, count: number) =>
  getPageItems(current, count).map((item) => (item.type === "page" ? item.page : "…"));

describe("getPageItems", () => {
  it("shows the first, the last, the current page and its neighbours, with gaps", () => {
    expect(pages(1, 7)).toEqual([1, 2, "…", 7]);
    expect(pages(5, 9)).toEqual([1, "…", 4, 5, 6, "…", 9]);
    expect(pages(9, 9)).toEqual([1, "…", 8, 9]);
  });

  it("shows a page instead of a gap that would hide only that page", () => {
    expect(pages(4, 9)).toEqual([1, 2, 3, 4, 5, "…", 9]);
    expect(pages(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("handles one page and no pages", () => {
    expect(pages(1, 1)).toEqual([1]);
    expect(pages(1, 0)).toEqual([]);
  });

  it("gives each gap a stable, unique key", () => {
    const gaps = getPageItems(5, 9).filter((item) => item.type === "gap");
    expect(gaps.map((gap) => (gap.type === "gap" ? gap.key : ""))).toEqual(["after-1", "after-6"]);
  });
});

describe("joinPhone / splitPhone (E.164)", () => {
  const CODES = ["+1", "+44", "+49", "+972", "+1242"];

  it("joins with nothing between, and round-trips", () => {
    expect(joinPhone("+972", "541234567")).toBe("+972541234567");
    expect(splitPhone(joinPhone("+972", "541234567"), CODES)).toEqual({ dialCode: "+972", digits: "541234567" });
    expect(splitPhone("+12025550123", CODES)).toEqual({ dialCode: "+1", digits: "2025550123" });
  });

  it("takes the longest calling code the number starts with", () => {
    expect(splitPhone("+12425551234", CODES)).toEqual({ dialCode: "+1242", digits: "5551234" });
    expect(splitPhone("+12025550123", ["+1242", "+1"])).toEqual({ dialCode: "+1", digits: "2025550123" });
  });

  it("ignores spaces, hyphens and brackets, so a number in the old hyphenated form still reads", () => {
    expect(splitPhone("+972-541234567", CODES)).toEqual({ dialCode: "+972", digits: "541234567" });
    expect(splitPhone(" +44 (20) 7946-0958 ", CODES)).toEqual({ dialCode: "+44", digits: "2079460958" });
  });

  it("reads a bare calling code, an unknown code and an empty value", () => {
    expect(splitPhone("+972", CODES)).toEqual({ dialCode: "+972", digits: "" });
    expect(splitPhone("+999123", CODES)).toEqual({ dialCode: "", digits: "999123" });
    expect(splitPhone("", CODES)).toEqual({ dialCode: "", digits: "" });
  });
});

describe("toErrorText", () => {
  it("passes a message through, formats it when asked, and keeps undefined", () => {
    expect(toErrorText("errors.required")).toBe("errors.required");
    expect(toErrorText("errors.required", (key) => `translated:${key}`)).toBe("translated:errors.required");
    expect(toErrorText(undefined, (key) => key)).toBeUndefined();
  });
});
