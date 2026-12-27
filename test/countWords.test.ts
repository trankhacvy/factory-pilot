import { describe, expect, it } from "vitest";
import { countWords } from "../src/text/countWords.ts";

describe("countWords", () => {
  it("counts words separated by spaces and line breaks", () => {
    expect(countWords("one two\nthree")).toBe(3);
  });

  it("ignores repeated and surrounding whitespace", () => {
    expect(countWords("  alpha   beta  ")).toBe(2);
  });

  it("returns zero for an empty text without throwing", () => {
    expect(countWords("")).toBe(0);
  });
});
