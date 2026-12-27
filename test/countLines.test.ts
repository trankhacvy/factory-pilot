import { describe, expect, it } from "vitest";
import { countLines } from "../src/text/countLines.ts";

describe("countLines", () => {
  it.each([
    ["", 0],
    ["a\nb", 2],
    ["a\nb\n", 2],
  ])("counts the lines in %j as %i", (text, expected) => {
    expect(countLines(text)).toBe(expected);
  });
});
