import { describe, expect, it } from "vitest";
import { slugify } from "../src/text/slugify.ts";

describe("slugify", () => {
  it("lower-cases and joins words with -", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("collapses punctuation and whitespace and trims the edges", () => {
    expect(slugify("  Invoice #42: Overdue!  ")).toBe("invoice-42-overdue");
  });

  it("returns an empty string for an empty text", () => {
    expect(slugify("")).toBe("");
  });
});
