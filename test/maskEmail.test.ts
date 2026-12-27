import { describe, expect, it } from "vitest";
import { maskEmail } from "../src/text/maskEmail.ts";

describe("maskEmail", () => {
  it("masks the local part and keeps the domain", () => {
    expect(maskEmail("alice@example.com")).toBe("a****@example.com");
  });

  it("keeps a one-letter local part", () => {
    expect(maskEmail("a@example.com")).toBe("a@example.com");
  });

  it("does not throw on empty text, and fully hides text without @", () => {
    expect(maskEmail("")).toBe("");
    expect(maskEmail("nobody")).toBe("******");
  });
});
