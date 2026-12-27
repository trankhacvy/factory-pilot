import { describe, expect, it } from "vitest";
import { padCode } from "../src/text/padCode.ts";

describe("padCode", () => {
  it("pads a number with zeros to the width", () => {
    expect(padCode(7, 3)).toBe("007");
  });

  it("returns the digits unchanged when already wide enough", () => {
    expect(padCode(12345, 3)).toBe("12345");
  });

  it("does not throw on empty text", () => {
    expect(() => padCode("", 3)).not.toThrow();
    expect(padCode("", 3)).toBe("000");
  });
});
