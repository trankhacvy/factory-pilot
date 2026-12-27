import { describe, expect, it } from "vitest";
import { truncate } from "../src/text/truncate.ts";

describe("truncate", () => {
  it("cuts long text and adds an ellipsis within the limit", () => {
    expect(truncate("abcdefghij", 7)).toBe("abcd...");
  });

  it("returns text unchanged when it fits", () => {
    expect(truncate("short", 10)).toBe("short");
  });

  it("returns an empty text without throwing", () => {
    expect(truncate("", 5)).toBe("");
  });
});
