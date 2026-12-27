import { describe, expect, it } from "vitest";
import { chunkText } from "../src/text/chunkText.ts";

describe("chunkText", () => {
  it("splits into parts of the given length, with a shorter last part", () => {
    expect(chunkText("abcdefg", 3)).toEqual(["abc", "def", "g"]);
  });

  it("gives one part when the text is shorter than the size", () => {
    expect(chunkText("abc", 5)).toEqual(["abc"]);
  });

  it("gives no parts for an empty text and does not throw", () => {
    expect(() => chunkText("", 3)).not.toThrow();
    expect(chunkText("", 3)).toEqual([]);
  });
});
