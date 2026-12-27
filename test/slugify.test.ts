import { describe, expect, it } from "vitest";
import { slugify } from "../src/text/slugify.ts";

describe("slugify", () => {
  it("lower-cases and joins words with a single dash", () => {
    expect(slugify("Hello,  World!")).toBe("hello-world");
  });

  it("returns an empty slug for empty text without throwing", () => {
    expect(slugify("")).toBe("");
  });

  it("trims leading and trailing separators and keeps accented letters", () => {
    expect(slugify("  Crème brûlée #42  ")).toBe("crème-brûlée-42");
  });
});
