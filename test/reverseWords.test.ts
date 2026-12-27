import { describe, expect, it } from "vitest";
import { reverseWords } from "../src/text/reverseWords.ts";

describe("reverseWords", () => {
  it("reverses word order", () => {
    expect(reverseWords("one two three")).toBe("three two one");
  });

  it("does not throw on empty text", () => {
    expect(reverseWords("")).toBe("");
  });

  it("collapses extra spacing", () => {
    expect(reverseWords("  hello   world ")).toBe("world hello");
  });
});
