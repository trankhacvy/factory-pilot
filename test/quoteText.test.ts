import { describe, expect, it } from "vitest";
import { quoteText } from "../src/text/quoteText.ts";

describe("quoteText", () => {
  it("wraps plain text in double quotes", () => {
    expect(quoteText("Northwind")).toBe('"Northwind"');
  });

  it("does not throw on empty text and returns an empty pair", () => {
    expect(() => quoteText("")).not.toThrow();
    expect(quoteText("")).toBe('""');
  });

  it("keeps a comma and a space in the text unchanged", () => {
    expect(quoteText("Acme, Inc.")).toBe('"Acme, Inc."');
  });
});
