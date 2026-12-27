import { describe, expect, it } from "vitest";
import { isBlank } from "../src/text/isBlank.ts";

describe("isBlank", () => {
  it("is true for empty text", () => {
    expect(isBlank("")).toBe(true);
  });

  it("is true for text of only white space", () => {
    expect(isBlank(" \t\n ")).toBe(true);
  });

  it("is false when a visible character is present", () => {
    expect(isBlank("  a  ")).toBe(false);
  });
});
