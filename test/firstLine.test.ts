import { describe, expect, it } from "vitest";
import { firstLine } from "../src/text/firstLine.ts";

describe("firstLine", () => {
  it.each([
    ["one\ntwo\nthree", "one"],
    ["one\r\ntwo", "one"],
    ["", ""],
  ])("gives the first line of %j as %j", (text, expected) => {
    expect(firstLine(text)).toBe(expected);
  });
});
