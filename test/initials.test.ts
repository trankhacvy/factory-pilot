import { describe, expect, it } from "vitest";
import { initials } from "../src/text/initials.ts";

describe("initials", () => {
  it("takes the upper case first letter of each word", () => {
    expect(initials("grace brewster hopper")).toBe("GBH");
  });

  it("returns an empty string for empty text without throwing", () => {
    expect(() => initials("")).not.toThrow();
    expect(initials("")).toBe("");
  });

  it("ignores leading, trailing, and repeated whitespace", () => {
    expect(initials("  alan   turing ")).toBe("AT");
  });
});
