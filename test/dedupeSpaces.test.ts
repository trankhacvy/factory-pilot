import { describe, expect, it } from "vitest";
import { dedupeSpaces } from "../src/text/dedupeSpaces.ts";

describe("dedupeSpaces", () => {
  it("collapses a run of spaces into one", () => {
    expect(dedupeSpaces("a     b")).toBe("a b");
  });

  it("accepts empty text", () => {
    expect(dedupeSpaces("")).toBe("");
  });

  it("keeps single spaces and collapses each separate run", () => {
    expect(dedupeSpaces(" a  b c ")).toBe(" a b c ");
  });
});
