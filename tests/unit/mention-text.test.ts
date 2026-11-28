import { describe, expect, it } from "vitest";
import { applyMention, findMention } from "../../src/patterns/MentionsInput/mention-text";

describe("findMention", () => {
  it("finds the mention the caret is at the end of", () => {
    expect(findMention("Ask @ja", 7)).toEqual({ start: 4, query: "ja" });
    expect(findMention("@", 1)).toEqual({ start: 0, query: "" });
  });

  it("works in the middle of the text, up to the caret only", () => {
    expect(findMention("Ask @jane later", 7)).toEqual({ start: 4, query: "ja" });
  });

  it("is not a mention in an address, or when the trigger does not follow white space", () => {
    expect(findMention("me@example.com", 14)).toBeNull();
    expect(findMention("a@b", 3)).toBeNull();
  });

  it("ends at white space", () => {
    expect(findMention("Ask @jane later", 15)).toBeNull();
    expect(findMention("Ask @jane ", 10)).toBeNull();
    expect(findMention("Ask @\nnext", 10)).toBeNull();
  });

  it("takes the last trigger before the caret", () => {
    expect(findMention("@ann and @bo", 12)).toEqual({ start: 9, query: "bo" });
  });

  it("is null with no trigger, or the caret before it", () => {
    expect(findMention("no mention", 10)).toBeNull();
    expect(findMention("Ask @jane", 3)).toBeNull();
  });

  it("takes another trigger character", () => {
    expect(findMention("see #tag", 8, "#")).toEqual({ start: 4, query: "tag" });
  });
});

describe("applyMention", () => {
  it("puts the person in place of what was typed, with a space after", () => {
    expect(applyMention("Ask @ja", { start: 4, query: "ja" }, "Jane Doe", 7)).toEqual({
      text: "Ask @Jane Doe ",
      caret: 14,
    });
  });

  it("keeps the text after the caret", () => {
    expect(applyMention("Ask @ja later", { start: 4, query: "ja" }, "Jane", 7)).toEqual({
      text: "Ask @Jane  later",
      caret: 10,
    });
  });

  it("takes another trigger character", () => {
    expect(applyMention("see #ta", { start: 4, query: "ta" }, "tags", 7, "#")).toEqual({
      text: "see #tags ",
      caret: 10,
    });
  });
});
