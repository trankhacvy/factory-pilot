import { describe, expect, it } from "vitest";
import { lastLine } from "../src/text/lastLine.ts";

describe("lastLine", () => {
  it("returns the last line of a multi-line text", () => {
    expect(lastLine("a\nb\nc")).toBe("c");
  });

  it("returns an empty string for an empty text without throwing", () => {
    expect(() => lastLine("")).not.toThrow();
    expect(lastLine("")).toBe("");
  });

  it("ignores one trailing CRLF and removes the carriage return", () => {
    expect(lastLine("a\r\nb\r\n")).toBe("b");
  });
});
