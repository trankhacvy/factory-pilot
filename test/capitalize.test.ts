import { describe, expect, it } from "vitest";
import { capitalize } from "../src/text/capitalize.ts";

describe("capitalize", () => {
  it("uppercases the first letter and leaves the rest unchanged", () => {
    expect(capitalize("hello world")).toBe("Hello world");
  });

  it("returns an empty text unchanged without throwing", () => {
    expect(capitalize("")).toBe("");
  });

  it("returns a first character with no upper case unchanged", () => {
    expect(capitalize("1st place")).toBe("1st place");
  });
});
