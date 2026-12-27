import { describe, expect, it } from "vitest";
import { stripTags } from "../src/text/stripTags.ts";

describe("stripTags", () => {
  it("removes tags and keeps the text between them", () => {
    expect(stripTags("<p>Hello <b>world</b></p>")).toBe("Hello world");
  });

  it("returns an empty text unchanged without throwing", () => {
    expect(stripTags("")).toBe("");
  });

  it("leaves text without tags unchanged", () => {
    expect(stripTags("plain text")).toBe("plain text");
  });
});
