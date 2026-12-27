import { describe, expect, it } from "vitest";
import { titleCase } from "../src/text/titleCase.ts";

describe("titleCase", () => {
  it("capitalizes the first letter of each word", () => {
    expect(titleCase("the quick brown fox")).toBe("The Quick Brown Fox");
  });

  it("returns empty text for empty input", () => {
    expect(titleCase("")).toBe("");
  });

  it("leaves the rest of each word and the spacing unchanged", () => {
    expect(titleCase("hELLO  wORLD 2nd")).toBe("HELLO  WORLD 2nd");
  });
});
