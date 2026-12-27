import { describe, expect, it } from "vitest";
import { trimLines } from "../src/text/trimLines.ts";

describe("trimLines", () => {
  it("trims each line and keeps the line breaks", () => {
    expect(trimLines("  a  \n\tb\t")).toBe("a\nb");
  });

  it("turns CRLF into LF", () => {
    expect(trimLines("a \r\nb\r\n")).toBe("a\nb\n");
  });

  it("returns empty text without throwing", () => {
    expect(trimLines("")).toBe("");
  });
});
